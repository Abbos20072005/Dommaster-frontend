import type { MetadataRoute } from 'next';

import { BASE_URL } from '@/utils/constants';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // the private pages (the cart, the cabinet, the checkout) and the endless addresses the bots
      // make (BLD-665: the server log showed 831 thousand `?_rsc=` requests, 37.5% of the server
      // time, and 13.5 thousand visits to the cart and the cabinet). The same rules for both
      // languages (`/ru` and `/uz`) and for the address without one.
      // `*_rsc=`: Next.js makes a new `_rsc` value for every request, so for a bot the addresses never
      // end. `*tab=` (`?tab=reviews`) and `*sort=` / `*sort_by=` are copies of the page; the rules
      // work with the parameter in any place of the query (the old `/*?sort=` only as the first one).
      // `/*sort_by=` is kept apart: the site sorts with `sort_by`, which `sort=` does not match.
      // `/cart` carries `noindex` too (BLD-579), but the load of the bots is the reason to close it;
      // a page of it that is already in the index leaves it slowly, as the robots file hides `noindex`.
      disallow: [
        ...['/ru', '/uz'].flatMap((prefix) =>
          ['/user/', '/checkout', '/cart'].map((path) => `${prefix}${path}`)
        ),
        '/cart',
        '/user',
        '/checkout',
        '/*_rsc=',
        '/*tab=',
        '/*sort=',
        '/*sort_by='
      ]
    },
    sitemap: `${BASE_URL}/sitemap.xml`
  };
}
