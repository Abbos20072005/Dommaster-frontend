import type { MetadataRoute } from 'next';

import { BASE_URL } from '@/utils/constants';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      // the private pages and the duplicates made by sorting (BLD-102); the same rules for both
      // languages (`/ru` and `/uz`). `?tab=` is no longer closed (BLD-453): the site does not link to it
      // any more and the old URLs must be opened to see their canonical.
      // `/cart` and `/search` are not closed (BLD-579): they carry `noindex`, and a page the robots
      // file closes is never read, so the search engine would never see that mark and would keep it.
      disallow: ['/ru', '/uz']
        .flatMap((prefix) => ['/user/', '/checkout'].map((path) => `${prefix}${path}`))
        .concat(['/*?sort=', '/*?sort_by='])
    },
    sitemap: `${BASE_URL}/sitemap.xml`
  };
}
