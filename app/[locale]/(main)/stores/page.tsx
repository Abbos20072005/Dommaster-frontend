import type { Metadata } from 'next';

import { Breadcrumbs } from '@/components/Breadcrumbs';
import { getLocale, getTranslations } from 'next-intl/server';

import { JsonLd } from '@/components/JsonLd';
import { BaseLayout, MobileHeader } from '@/components/layout';
import { storesJsonLd } from '@/lib/jsonLd';
import { getStores } from '@/utils/api/requests';

import { StoresView } from './_components/StoresView';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    title: { absolute: t('Stores meta title') },
    description: t('Stores meta description')
  };
}

const StoresPage = async () => {
  const t = await getTranslations();
  const locale = await getLocale();
  // the active shops in the order of the API; without them the page still opens
  const stores = (await getStores().catch(() => undefined))?.data.result ?? [];

  return (
    <div>
      <JsonLd data={[...storesJsonLd(stores, locale)]} />
      <MobileHeader />
      <BaseLayout className='mt-2 space-y-4 md:mt-4'>
        <Breadcrumbs items={[{ name: t('Stores') }]} />
        <h1 className='text-lg font-bold md:text-3xl lg:text-4xl'>{t('Stores')}</h1>
        <p className='text-muted-foreground max-w-3xl text-sm md:text-base'>{t('Stores intro')}</p>
        {stores.length ? (
          <StoresView stores={stores} />
        ) : (
          <p className='text-muted-foreground py-10 text-center'>{t('No stores available')}</p>
        )}
      </BaseLayout>
    </div>
  );
};

export default StoresPage;
