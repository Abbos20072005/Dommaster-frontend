import type { Metadata } from 'next';

import { Breadcrumbs } from '@/components/Breadcrumbs';
import { getTranslations } from 'next-intl/server';
import { useTranslations } from 'next-intl';

import { BaseLayout, MobileHeader } from '@/components/layout';

import { ReviewsList } from './_components/ReviewsList';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return { title: t('Reviews'), description: t('metadata.pages.reviews') };
}

const ReviewsPage = () => {
  const t = useTranslations();

  return (
    <div>
      <MobileHeader />
      <BaseLayout className='mt-2 space-y-6 md:mt-4'>
        <Breadcrumbs items={[{ name: t('Reviews') }]} />
        <h1 className='text-lg font-bold md:text-3xl'>{t('Reviews')}</h1>
        <ReviewsList />
      </BaseLayout>
    </div>
  );
};

export default ReviewsPage;
