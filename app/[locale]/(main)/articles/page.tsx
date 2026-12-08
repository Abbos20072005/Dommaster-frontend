import type { Metadata } from 'next';

import { Breadcrumbs } from '@/components/Breadcrumbs';
import { getTranslations } from 'next-intl/server';
import { useTranslations } from 'next-intl';

import { BaseLayout, MobileHeader } from '@/components/layout';

import { ArticlesList } from './_components/ArticlesList';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return { title: t('Articles'), description: t('metadata.pages.articles') };
}

const ArticlesPage = () => {
  const t = useTranslations();

  return (
    <div>
      <MobileHeader />
      <BaseLayout className='mt-2 space-y-6 md:mt-4'>
        <Breadcrumbs items={[{ name: t('Articles') }]} />
        <h1 className='text-lg font-bold md:text-3xl'>{t('Articles')}</h1>
        <ArticlesList />
      </BaseLayout>
    </div>
  );
};

export default ArticlesPage;
