import type { Metadata } from 'next';

import { Breadcrumbs } from '@/components/Breadcrumbs';
import { format } from 'date-fns';
import { getTranslations } from 'next-intl/server';

import { withMainPhone } from '@/lib/phone';
import { htmlToText } from '@/lib/seo';

import { BaseLayout, MobileHeader } from '@/components/layout';
import { getReviewById } from '@/utils/api/requests';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const response = await getReviewById({ id });
  const { title, description } = response.data.result;

  return { title, description: htmlToText(description) || undefined };
}

const ReviewPage = async ({ params }: Props) => {
  const t = await getTranslations();
  const { id } = await params;
  const reviewResponse = await getReviewById({ id });
  const review = reviewResponse.data.result;

  return (
    <div>
      <MobileHeader />
      <BaseLayout className='mt-2 max-w-4xl space-y-6 md:mt-4'>
        <Breadcrumbs
          items={[
            { name: t('Reviews'), path: '/reviews' },
            { name: review.title, hidden: true }
          ]}
        />
        <h1 className='text-lg font-bold md:text-3xl lg:text-4xl'>{review.title}</h1>
        <p className='text-muted-foreground text-sm'>{format(review.created_at, 'dd.MM.yyyy')}</p>
        <div
          className='prose prose-sm md:prose-base max-w-max'
          dangerouslySetInnerHTML={{ __html: withMainPhone(review.description) }}
        />
      </BaseLayout>
    </div>
  );
};

export default ReviewPage;
