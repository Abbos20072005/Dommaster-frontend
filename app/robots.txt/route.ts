import { BASE_URL } from '@/utils/constants';

/**
 * `robots.txt` is a route and not `app/robots.ts` (BLD-697): the `MetadataRoute.Robots` type of
 * Next.js has no `Clean-param`, which Yandex reads and Google ignores. Yandex ignores the `*` group
 * when it has a group of its own, so the group `Yandex` repeats the rules and adds `Clean-param`:
 * the ads and the social networks add these parameters to the address, and they never change the
 * page.
 */
const YANDEX_CLEAN_PARAM = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'gclid',
  'yclid',
  'fbclid'
].join('&');

// the private pages (the cart, the cabinet, the checkout) and the endless addresses the bots
// make (BLD-665: the server log showed 831 thousand `?_rsc=` requests, 37.5% of the server
// time, and 13.5 thousand visits to the cart and the cabinet). The same rules for both
// languages (`/ru` and `/uz`) and for the address without one.
// `*_rsc=`: Next.js makes a new `_rsc` value for every request, so for a bot the addresses never
// end. `*tab=` (`?tab=reviews`) and `*sort=` / `*sort_by=` are copies of the page; the rules
// work with the parameter in any place of the query (the old `/*?sort=` only as the first one).
// `/*sort_by=` is kept apart: the site sorts with `sort_by`, which `sort=` does not match.
// `/cart` is NOT closed here on purpose (BLD-579, the decision of 01.12, confirmed in BLD-665 on
// 09.12): the page carries `noindex`, and Google sees it only if it may read the page. If the
// robots file closes it, a cart page already in the index stays there. The load of the bots on the
// cart comes from `?_rsc=`, which `/*_rsc=` closes. Do not add `/cart` back.
const DISALLOW = [
  ...['/ru', '/uz'].flatMap((prefix) => ['/user/', '/checkout'].map((path) => `${prefix}${path}`)),
  '/user',
  '/checkout',
  '/*_rsc=',
  '/*tab=',
  '/*sort=',
  '/*sort_by='
];

const group = (userAgent: string, extra: string[] = []) =>
  [
    `User-Agent: ${userAgent}`,
    'Allow: /',
    ...DISALLOW.map((path) => `Disallow: ${path}`),
    ...extra
  ].join('\n');

const BODY = [
  group('*'),
  group('Yandex', [`Clean-param: ${YANDEX_CLEAN_PARAM}`]),
  `Sitemap: ${BASE_URL}/sitemap.xml`
].join('\n\n');

export const dynamic = 'force-static';

export const GET = () =>
  new Response(`${BODY}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate'
    }
  });
