import type { MetadataRoute } from 'next';

import { languagePair } from '@/lib/sitemap';
import { newsHref } from '@/lib/urls';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const res = await fetch(`${process.env.API_URL}base/news/?page_size=10000`);
  const data = (await res.json()) as NewsListResponse;
  const news = data.result.content || [];

  return news.flatMap((item) => {
    const path = newsHref(item);
    // the creation date: the API gives no date of the last change
    // the API gives the time of Tashkent without a zone; a date with a time needs one (BLD-675)
    return languagePair(
      { ru: path, uz: path },
      { lastModified: `${item.created_at.slice(0, 19)}+05:00` }
    );
  });
}
