import type { Metadata } from 'next';

import { isAxiosError } from 'axios';
import { format } from 'date-fns';
import { getLocale, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { notFound } from 'next/navigation';

import { withMainPhone } from '@/lib/phone';
import { articleJsonLd, breadcrumbJsonLd } from '@/lib/jsonLd';
import { fitTitle, htmlToText, shareCards } from '@/lib/seo';
import { JsonLd } from '@/components/JsonLd';

import { BaseLayout, MobileHeader } from '@/components/layout';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb';
import { RecentlyViewedProducts } from '@/modules/product';
import { getNewsById, getNewsList } from '@/utils/api/requests';

interface Props {
  params: Promise<{ id: string }>;
}

/** A removed (or unknown) news item is a 404 page, not a 500 server error. */
const getNews = async (id: string) => {
  try {
    return (await getNewsById({ id })).data.result;
  } catch (error) {
    if (isAxiosError(error) && error.response && error.response.status < 500) notFound();
    throw error;
  }
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const news = await getNews(id);
  const title = fitTitle([`${news.title} | Buildex`, news.title]);
  const description = htmlToText(news.description) || undefined;

  return {
    title: { absolute: title },
    description,
    ...shareCards({ title, description: description ?? title, image: news.image || undefined })
  };
}

const NewsPage = async ({ params }: Props) => {
  const t = await getTranslations();
  const { id } = await params;
  const news = await getNews(id);

  // the detail endpoint has no `image` yet — take the banner from the list item
  let image: string | null = news.image || null;
  if (!image) {
    try {
      const list = await getNewsList({ config: { params: { page_size: 100 } } });
      const items = list.data.result.content;
      image = items.find((item) => item.id === news.id)?.image || null;
    } catch {
      // no banner is better than no article
    }
  }

  const locale = await getLocale();

  return (
    <div>
      <JsonLd
        data={[
          articleJsonLd({ ...news, image }, locale),
          breadcrumbJsonLd(
            [
              { name: t('Home'), path: '/' },
              { name: t('News'), path: '/blogs' },
              { name: news.title }
            ],
            locale
          )
        ]}
      />
      <MobileHeader />
      <BaseLayout className='mt-2 max-w-4xl space-y-6 md:mt-4'>
        <Breadcrumb className='mb-2 md:mb-4'>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href='/'>{t('Home')}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href='/blogs'>{t('News')}</BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className='text-lg font-bold md:text-3xl lg:text-4xl'>{news.title}</h1>
        <p className='text-muted-foreground text-sm'>{format(news.created_at, 'dd.MM.yyyy')}</p>
        {image && (
          <Image
            priority
            alt={news.title || 'Buildex'}
            className='aspect-video w-full rounded-xl object-cover'
            height={576}
            src={image}
            width={1024}
          />
        )}
        <div
          className='prose prose-sm md:prose-base max-w-max'
          // the title above is the only H1 of the page: one written in the text becomes an H2
          dangerouslySetInnerHTML={{
            __html: withMainPhone(news.description).replace(/<(\/?)h1(?=[\s/>])/gi, '<$1h2')
          }}
        />
      </BaseLayout>
      {/* a separate, full-width block: the article column above is narrow */}
      <BaseLayout className='mt-8'>
        <RecentlyViewedProducts />
      </BaseLayout>
    </div>
  );
};

export default NewsPage;
