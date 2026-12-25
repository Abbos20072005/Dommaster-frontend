import type { NextConfig } from 'next';

import createNextIntlPlugin from 'next-intl/plugin';

import { LIFTING_ENABLED, PICKUP_ENABLED } from './lib/features';

const withNextIntl = createNextIntlPlugin();

/**
 * The hosts the images come from: the site, the API, the CDN (BLD-765), the host of `API_URL` (staging, local) and
 * YouTube (the previews of the video cards).
 */
const imageHosts = [
  ...new Set(
    ['buildex.uz', 'www.buildex.uz', 'api.buildex.uz', 'cdn.buildex.uz', 'img.youtube.com', 'i.ytimg.com'].concat(
      (() => {
        try {
          return process.env.API_URL ? [new URL(process.env.API_URL).hostname] : [];
        } catch {
          return [];
        }
      })()
    )
  )
];

const nextConfig: NextConfig = {
  // no `X-Powered-By: Next.js` in the answers (BLD-352)
  poweredByHeader: false,
  // the Docker image carries only what the server needs; `next start` does not use it
  output: process.env.DOCKER ? 'standalone' : undefined,
  // the trailing slash is cut by the proxy: the redirect of Next went first and made a chain of
  // two for an old address, `/catalog/` → `/catalog` → `/ru/catalog` (BLD-613)
  skipTrailingSlashRedirect: true,
  // the style sheets go into the page itself: two blocking CSS requests (140 KB) held the first
  // paint of a phone back (BLD-395)
  experimental: { inlineCss: true },
  // Metadata (title, description, canonical) is resolved before the HTML is sent for every
  // user agent: with streaming it ended up at the end of the page, where Yandex and Bing miss it.
  htmlLimitedBots: /.*/,
  // iOS reads the file of the universal links (`public/.well-known`) as JSON, and its name has
  // no extension
  async headers() {
    return [
      {
        source: '/.well-known/apple-app-site-association',
        headers: [{ key: 'Content-Type', value: 'application/json' }]
      }
    ];
  },
  // the news section is "Articles" at /blogs: the old addresses lead to the new ones with one 301
  async redirects() {
    return [
      // the legal texts name these addresses (BLD-103, BLD-287); the Russian site is at `/ru`, so
      // the old root address and the `/ru` one both lead there with one 301
      ...['', '/ru'].flatMap((prefix) => [
        { source: `${prefix}/delivery`, destination: '/ru/courier-delivery', permanent: true },
        { source: `${prefix}/payment`, destination: '/ru/payment-methods', permanent: true },
        { source: `${prefix}/requisites`, destination: '/ru/contacts', permanent: true },
        { source: `${prefix}/news`, destination: '/ru/blogs', permanent: true },
        { source: `${prefix}/news/:id`, destination: '/ru/blogs/:id', permanent: true }
      ]),
      // there is no pickup (BLD-699): its page leads to the delivery
      ...(PICKUP_ENABLED
        ? []
        : [
            { source: '/pickup', destination: '/ru/courier-delivery', permanent: false },
            { source: '/ru/pickup', destination: '/ru/courier-delivery', permanent: false },
            { source: '/uz/pickup', destination: '/uz/courier-delivery', permanent: false }
          ]),
      // the lifting to a floor is not offered yet (BLD-458): its page leads to the delivery
      // (temporary, until `LIFTING_ENABLED` is turned on)
      ...(LIFTING_ENABLED
        ? []
        : [
            { source: '/lifting', destination: '/ru/courier-delivery', permanent: false },
            { source: '/ru/lifting', destination: '/ru/courier-delivery', permanent: false },
            { source: '/uz/lifting', destination: '/uz/courier-delivery', permanent: false }
          ])
    ];
  },
  env: {
    YANDEX_KEY: process.env.YANDEX_KEY,
    SUGGEST_KEY: process.env.SUGGEST_KEY,
    API_URL: process.env.API_URL
  },
  images: {
    // Images are resized for the screen and served as WebP (BLD-246). The optimizer fetches
    // them from the API server, so only the known hosts are allowed (not any URL).
    formats: ['image/webp'],
    // the optimized copy is kept for 30 days (the default is 60 seconds)
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: imageHosts.flatMap((hostname) => [
      { protocol: 'https' as const, hostname, pathname: '/**' },
      ...(hostname === 'localhost'
        ? [{ protocol: 'http' as const, hostname, pathname: '/**' }]
        : [])
    ])
  }
};

export default withNextIntl(nextConfig);
