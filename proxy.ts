import type { NextRequest } from 'next/server';

import createMiddleware from 'next-intl/middleware';
import { NextRequest as Request, NextResponse } from 'next/server';

import {
  nearestBrandPath,
  goneProductPath,
  nearestCatalogPath,
  productSlugById,
  toLanguage
} from './lib/catalogTree';
import { pageLastModified } from './lib/lastModified';
import { splitLocale, withLocale } from './lib/localePath';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

/** A plain URL: `nextUrl` would put the trailing slash of the request back on the new path. */
const moveTo = (request: NextRequest, pathname: string, search = request.nextUrl.search) => {
  const url = new URL(request.url);
  url.pathname = pathname;
  url.search = search;
  return NextResponse.redirect(url, 301);
};

/**
 * The old numeric addresses lead to the readable ones with ONE 301 (BLD-243):
 * /product/2294 -> /product/{slug}-2294, /category/1/191/699 -> /catalog/{a}/{b}/{c},
 * /brand/14?brand=14 -> /brand/{slug}. The language of the address (`/uz/...`) is kept; without
 * one the cookie decides. A category or a brand that is gone leads to the nearest parent
 * (`/category/12/243` -> `/catalog/santehnika`, `/brand/9999` -> `/brands`). A product that is
 * gone leads to the item category the backend names for it (BLD-645); a product without one, or
 * an answer that failed, is left to the page (404).
 */
const redirectOldAddress = async (request: NextRequest) => {
  const { pathname, searchParams } = request.nextUrl;
  const { locale: pathLocale, path } = splitLocale(pathname);
  const prefixed = pathname !== path;
  // an address without `/uz` is Russian whatever the cookie says (BLD-488)
  const language = prefixed ? toLanguage(pathLocale) : toLanguage('ru');

  let target: string | null = null;

  const product = /^\/product\/(\d+)\/?$/.exec(path);
  const category = /^\/category\/(\d+)(?:\/(\d+))?(?:\/(\d+))?\/?$/.exec(path);
  const brand = /^\/brand\/(\d+)\/?$/.exec(path);

  if (product) {
    const slug = await productSlugById(Number(product[1]), language);
    // a product that is gone leads to its category at once: not a 301 to a page that is a 404
    target = slug ? `/product/${slug}` : await goneProductPath(Number(product[1]), language);
  } else if (category) {
    const ids = category.slice(1).filter(Boolean).map(Number);
    target = await nearestCatalogPath(ids, language);
  } else if (brand) {
    target = await nearestBrandPath(Number(brand[1]), language);
  }
  if (!target) return null;

  // `?brand=` repeated the id of the brand: the readable address does not need it
  searchParams.delete('brand');
  return moveTo(request, withLocale(target, language), searchParams.toString());
};

/**
 * Capitals in the address (`/RU`, `/Catalog`) lead to the lower case, with ONE 301 that also puts
 * the language and cuts the trailing slash (BLD-697). Only the letters change: `%D0` stays as it is,
 * or the browser would write it back in capitals and the address would redirect to itself.
 */
const lowerCasePath = (pathname: string) =>
  pathname.replace(/%[0-9A-Fa-f]{2}|[A-Z]+/g, (part) =>
    part[0] === '%' ? part : part.toLowerCase()
  );

export default async function proxy(request: NextRequest) {
  const lower = lowerCasePath(request.nextUrl.pathname);
  if (lower !== request.nextUrl.pathname) {
    const clean = lower.replace(/\/+$/, '') || '/';
    return moveTo(request, /^\/(ru|uz)(\/|$)/.test(lower) ? clean : withLocale(clean, 'ru'));
  }

  // BLD-698: there are no shops to visit (the company sells online and delivers), so the old page
  // of the shops leads to the contacts with ONE 301; the language of the address is kept
  const shops = splitLocale(request.nextUrl.pathname);
  if (/^\/stores\/?$/.test(shops.path)) {
    const prefixed = request.nextUrl.pathname !== shops.path;
    return moveTo(request, withLocale('/contacts', prefixed ? shops.locale : 'ru'), '');
  }

  const redirect = await redirectOldAddress(request);
  if (redirect) return redirect;

  // the Russian site used to be at the root: `/catalog/x` → `/ru/catalog/x`, and a trailing slash is
  // cut, both with ONE 301; the query is kept (the old address of Google, the links of the letters
  // and the legal texts)
  const { pathname } = request.nextUrl;
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (!/^\/(ru|uz)(\/|$)/.test(pathname)) return moveTo(request, withLocale(clean, 'ru'));
  if (pathname !== clean) return moveTo(request, clean);

  // the root layout builds the canonical URL of every page from these (BLD-240)
  const headers = new Headers(request.headers);
  headers.set('x-pathname', request.nextUrl.pathname);
  headers.set('x-search', request.nextUrl.search);

  // BLD-352, BLD-451: a product, category or brand page gets `Last-Modified` (the `updated_at` of
  // the page) and, when it has not changed since the `If-Modified-Since` of the request, an empty
  // 304 instead of the whole page. `no-cache` lets the browser and the bots keep the page but
  // makes them ask before using it, so an old price is never shown.
  let lastModified: Date | null = null;
  if (request.method === 'GET') {
    const { locale, path } = splitLocale(request.nextUrl.pathname);
    lastModified = await pageLastModified(
      path,
      request.nextUrl.pathname !== path ? locale : 'ru',
      request.nextUrl.search
    );
    const since = Date.parse(request.headers.get('if-modified-since') ?? '');
    if (lastModified && !Number.isNaN(since) && lastModified.getTime() <= since) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          'Last-Modified': lastModified.toUTCString(),
          'Cache-Control': 'private, no-cache'
        }
      });
    }
  }

  const response = await intlMiddleware(new Request(request, { headers }));
  if (lastModified) {
    response.headers.set('Last-Modified', lastModified.toUTCString());
    response.headers.set('Cache-Control', 'private, no-cache');
  }
  return response;
}

export const config = {
  // Match all pathnames except for
  // - … if they start with `/api`, `/trpc`, `/_next` or `/_vercel`
  // - … the ones containing a dot (e.g. `favicon.ico`)
  matcher: '/((?!api|trpc|_next|_vercel|.*\\..*).*)'
};
