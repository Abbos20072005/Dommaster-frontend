import type { Metadata } from 'next';

import { getTranslations } from 'next-intl/server';

import { AuthWrapper } from '@/modules/auth';

import { EstimateDetails } from '../../../_components/EstimateDetails';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return { title: t('Estimate') };
}

const EstimatePage = () => (
  <AuthWrapper>
    <EstimateDetails />
  </AuthWrapper>
);

export default EstimatePage;
