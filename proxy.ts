import type { NextRequest } from 'next/server';

import createMiddleware from 'next-intl/middleware';
import { NextRequest as Request, NextResponse } from 'next/server';

import {
  nearestBrandPath,
  nearestCatalogPath,
  productSlugById,
  toLanguage
} from './lib/catalogTree';
import { pageLastModified } from './lib/lastModified';
import { splitLocale, withLocale } from './lib/localePath';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

/**
 * The old numeric addresses lead to the readable ones with ONE 301 (BLD-243):
 * /product/2294 -> /product/{slug}-2294, /category/1/191/699 -> /catalog/{a}/{b}/{c},
 * /brand/14?brand=14 -> /brand/{slug}. The language of the address (`/uz/...`) is kept; without
 * one the cookie decides. A category or a brand that is gone leads to the nearest parent
 * (`/category/12/243` -> `/catalog/santehnika`, `/brand/9999` -> `/brands`). A product that is
 * gone, or an answer that failed, is left to the page (404).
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
    if (slug) target = `/product/${slug}`;
  } else if (category) {
    const ids = category.slice(1).filter(Boolean).map(Number);
    target = await nearestCatalogPath(ids, language);
  } else if (brand) {
    target = await nearestBrandPath(Number(brand[1]), language);
  }
  if (!target) return null;

  const url = request.nextUrl.clone();
  url.pathname = withLocale(target, language);
  // `?brand=` repeated the id of the brand: the readable address does not need it
  searchParams.delete('brand');
  url.search = searchParams.toString() ? `?${searchParams.toString()}` : '';
  return NextResponse.redirect(url, 301);
};

export default async function proxy(request: NextRequest) {
  const redirect = await redirectOldAddress(request);
  if (redirect) return redirect;

  // the Russian site used to be at the root: `/catalog/x` → `/ru/catalog/x` with ONE 301, the query
  // is kept (the old address of Google, the links of the letters and the legal texts)
  const { pathname } = request.nextUrl;
  if (!/^\/(ru|uz)(\/|$)/.test(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = withLocale(pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/', 'ru');
    return NextResponse.redirect(url, 301);
  }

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
