import type { MetadataRoute } from 'next';

import { LIFTING_ENABLED, PICKUP_ENABLED, PRO_PUBLIC } from '@/lib/features';
import { languagePair } from '@/lib/sitemap';

/**
 * The fixed pages, each in Russian and Uzbek (`/uz/...`) with hreflang. `/requisites` (404) is not
 * listed: only the addresses that open are in the sitemap. `/pro` is not listed until it is opened
 * for the search engines (the launch day, `PRO_PUBLIC` in `lib/features`).
 *
 * `lastmod` is the day the page (its code or its text in `content/trust`) was last changed in git,
 * not the day of the build: a date that moves with every deploy tells the search engine nothing.
 * Change the date here together with the page.
 */
const PAGES: [path: string, lastModified: string][] = [
  ['/', '2026-11-16'],
  ['/about', '2026-10-20'],
  ['/courier-delivery', '2026-10-19'],
  ['/payment-methods', '2026-10-19'],
  ['/returns', '2026-10-19'],
  ['/faq', '2026-11-24'],
  ['/contacts', '2026-12-11'],
  ['/services', '2026-10-28'],
  ...(PICKUP_ENABLED ? ([['/pickup', '2026-10-27']] as [string, string][]) : []),
  ...(LIFTING_ENABLED ? ([['/lifting', '2026-10-27']] as [string, string][]) : []),
  ['/legal-entities', '2026-10-27'],
  // opened with the launch (BLD-696); put the day of the launch deploy as `lastmod` when it is set
  ...(PRO_PUBLIC ? ([['/pro', '2026-12-25']] as [string, string][]) : []),
  ['/oferta', '2026-12-02'],
  ['/privacy', '2026-12-02'],
  ['/privacy/partners', '2026-10-20'],
  ['/privacy-request', '2026-10-20'],
  ['/catalog', '2026-11-03'],
  ['/brands', '2026-11-02'],
  ['/blogs', '2026-11-16']
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap(([path, lastModified]) =>
    languagePair({ ru: path, uz: path }, { lastModified })
  );
}
