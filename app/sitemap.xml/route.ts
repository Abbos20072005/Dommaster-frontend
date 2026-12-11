import { PRODUCTS_PER_SITEMAP } from '@/lib/sitemap';
import { BASE_URL } from '@/utils/constants';

// the index is rebuilt once an hour
export const revalidate = 3600;

/**
 * The latest `<lastmod>` of a sitemap file: the date of its newest page (BLD-675). It is read from
 * the file itself, so the index says what the file says. `null` (no date in it, or no answer in
 * time): the file is listed without one, which is allowed.
 */
const lastModified = async (url: string): Promise<string | null> => {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
    if (!res.ok) return null;
    const dates = [...(await res.text()).matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(
      (match) => match[1]
    );
    // the dates are ISO strings of one shape per file, so the text order is the time order
    return dates.length ? dates.reduce((latest, date) => (date > latest ? date : latest)) : null;
  } catch {
    return null;
  }
};

/** `items` through `load`, `limit` at a time, in the same order. */
const mapLimit = async <T, R>(items: T[], limit: number, load: (item: T) => Promise<R>) => {
  const results: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const index = next++;
        results[index] = await load(items[index]);
      }
    })
  );
  return results;
};

/**
 * `/sitemap.xml` is a sitemap INDEX (`<sitemapindex>`): it lists the sitemaps, not the pages.
 * Search engines read the files it lists, so the products and the categories are found
 * (BLD-102). The Next.js `sitemap.ts` can only make a `<urlset>`, hence a route handler.
 */
export async function GET() {
  let productFiles = 0;
  try {
    const res = await fetch(`${process.env.API_URL}product/filter/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page: 1, page_size: 1 })
    });
    const data = (await res.json()) as ProductsResponse;
    productFiles = Math.ceil((data.result?.totalElements ?? 0) / PRODUCTS_PER_SITEMAP);
  } catch {
    // without the product files the rest of the index is still better than an error
  }

  const sitemaps = [
    `${BASE_URL}/sitemaps/static/sitemap.xml`,
    `${BASE_URL}/sitemaps/categories/sitemap.xml`,
    `${BASE_URL}/sitemaps/brands/sitemap.xml`,
    `${BASE_URL}/sitemaps/filter-pages/sitemap.xml`,
    `${BASE_URL}/sitemaps/news/sitemap.xml`,
    ...Array.from(
      { length: productFiles },
      (_, index) => `${BASE_URL}/sitemaps/products/sitemap/${index + 1}.xml`
    )
  ];

  const dates = await mapLimit(sitemaps, 5, lastModified);

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps
  .map(
    (loc, index) =>
      `  <sitemap><loc>${loc}</loc>${dates[index] ? `<lastmod>${dates[index]}</lastmod>` : ''}</sitemap>`
  )
  .join('\n')}
</sitemapindex>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400'
    }
  });
}
