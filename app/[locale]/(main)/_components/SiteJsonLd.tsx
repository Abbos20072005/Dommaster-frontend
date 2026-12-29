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
  // a failed request must not break the whole home page
  const info = await getCompanyInfo(toLanguage(locale)).catch(() => null);
  if (!info) return null;

  return <JsonLd data={siteJsonLd(locale, info)} />;
};
