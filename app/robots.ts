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
      // `/cart` is NOT closed here on purpose (BLD-579, the decision of 01.12, confirmed in BLD-665 on
      // 09.12): the page carries `noindex`, and Google sees it only if it may read the page. If the
      // robots file closes it, a cart page already in the index stays there. The load of the bots on the
      // cart comes from `?_rsc=`, which `/*_rsc=` closes. Do not add `/cart` back.
      disallow: [
        ...['/ru', '/uz'].flatMap((prefix) =>
          ['/user/', '/checkout'].map((path) => `${prefix}${path}`)
        ),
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
