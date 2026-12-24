import type { NextRequest } from 'next/server';

import { readFileSync } from 'fs';
import createMiddleware from 'next-intl/middleware';
import { NextRequest as Request, NextResponse } from 'next/server';

import { pageLastModified } from './lib/lastModified';
import { findOldAddress, goneHtml } from './lib/oldAddress';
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
 * Capitals in the address (`/RU`, `/Catalog`) lead to the lower case, with ONE 301 that also puts
 * the language and cuts the trailing slash (BLD-697). Only the letters change: `%D0` stays as it is,
 * or the browser would write it back in capitals and the address would redirect to itself.
 */
const lowerCasePath = (pathname: string) =>
  pathname.replace(/%[0-9A-Fa-f]{2}|[A-Z]+/g, (part) =>
    part[0] === '%' ? part : part.toLowerCase()
  );

/** While the server works are on, every page answers with this notice; set to `false` after them. */
const MAINTENANCE = false;

export default async function proxy(request: NextRequest) {
  if (MAINTENANCE) {
    // 503 + Retry-After: search engines keep the old pages and come back later
    return new NextResponse(readFileSync('maintenance/index.html', 'utf8'), {
      status: 503,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Retry-After': '3600' }
    });
  }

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

  // BLD-683: an old address goes to the final page with ONE redirect (the language and the current
  // slug together); a product or an article that is gone for good is a 410
  const old = await findOldAddress(request.nextUrl.pathname, request.nextUrl.search);
  if (old) {
    if ('gone' in old) {
      return new NextResponse(goneHtml(old.gone), {
        status: 410,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      });
    }
    return moveTo(request, old.pathname, old.search);
  }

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
