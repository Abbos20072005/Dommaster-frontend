import type { Metadata } from 'next';

import { Breadcrumbs } from '@/components/Breadcrumbs';
import { getLocale, getTranslations } from 'next-intl/server';
import { unstable_cache } from 'next/cache';

import { BaseLayout, MobileHeader } from '@/components/layout';
import { toLanguage } from '@/lib/catalogTree';
import { shareCards } from '@/lib/seo';
import { RecentlyViewedProducts } from '@/modules/product';
import { getNewsList } from '@/utils/api/requests';

import { NewsList } from './_components/NewsList';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  const title = t('News meta title');
  const description = t('metadata.pages.news');

  return { title: { absolute: title }, description, ...shareCards({ title, description }) };
}

/** the same request as the list makes in the browser: the first (big) page of the news */
const getCachedNews = unstable_cache(
  async (language: 'ru' | 'uz') => {
    const response = await getNewsList({
      config: { params: { page: 1, page_size: 100 }, headers: { 'Accept-Language': language } }
    });
    return response.data;
  },
  ['news-list'],
  { revalidate: 300 }
);

const NewsPage = async () => {
  const t = await getTranslations();
  // the articles are in the HTML with their links (BLD-426): without them the search engines
  // found the articles only through the sitemap. A failed request leaves the list to the browser.
  const initial = await getCachedNews(toLanguage(await getLocale())).catch(() => null);

  return (
    <div>
      <MobileHeader />
      <BaseLayout className='mt-2 space-y-6 md:mt-4'>
        <Breadcrumbs items={[{ name: t('News') }]} />
        <h1 className='text-lg font-bold md:text-3xl'>{t('News')}</h1>
        <NewsList initial={initial} />
        <RecentlyViewedProducts />
      </BaseLayout>
    </div>
  );
};

export default NewsPage;
