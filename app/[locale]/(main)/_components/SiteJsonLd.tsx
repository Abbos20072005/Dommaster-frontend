import { getLocale } from 'next-intl/server';

import { JsonLd } from '@/components/JsonLd';
import { toLanguage } from '@/lib/catalogTree';
import { getCompanyInfo } from '@/lib/companyInfo';
import { siteJsonLd } from '@/lib/jsonLd';

/**
 * The markup of the company of the home page: the Organization and the site search. There is no
 * `Store`: the company sells online and delivers, it has no shop to visit (BLD-698).
 */
export const SiteJsonLd = async () => {
  const locale = await getLocale();
  const info = await getCompanyInfo(toLanguage(locale));

  return <JsonLd data={siteJsonLd(locale, info)} />;
};
