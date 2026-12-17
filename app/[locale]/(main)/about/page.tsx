import type { Metadata } from 'next';

import { Breadcrumbs } from '@/components/Breadcrumbs';
import { getLocale, getTranslations } from 'next-intl/server';

import { withCurrentCompany, withMainPhone } from '@/lib/phone';
import { BaseLayout, MobileHeader } from '@/components/layout';
import { shareCards } from '@/lib/seo';
import { getAbout } from '@/utils/api/requests';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  // edited in the admin panel; our own texts stand in while a field is empty or the API is down
  const about = await getAbout()
    .then((response) => response.data.result)
    .catch(() => null);
  const title = about?.meta_title || t('About meta title');
  const description = about?.meta_description || t('metadata.pages.about');

  return { title: { absolute: title }, description, ...shareCards({ title, description }) };
}

const ArticlesPage = async () => {
  const t = await getTranslations();
  const locale = await getLocale();
  const aboutResponse = await getAbout();
  const about = aboutResponse.data.result.description;

  return (
    <div>
      <MobileHeader />
      <BaseLayout className='mt-2 max-w-4xl space-y-6 md:mt-4'>
        <Breadcrumbs items={[{ name: t('About company') }]} />
        <h1 className='sr-only'>{t('About company')}</h1>
        <div
          className='prose prose-sm md:prose-base max-w-max'
          dangerouslySetInnerHTML={{ __html: withCurrentCompany(withMainPhone(about), locale) }}
        />
      </BaseLayout>
    </div>
  );
};

export default ArticlesPage;
