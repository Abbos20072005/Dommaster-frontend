import { getLocale } from 'next-intl/server';

import { JsonLd } from '@/components/JsonLd';
import { siteJsonLd } from '@/lib/jsonLd';
import { getStores } from '@/utils/api/requests';

/**
 * The markup of the company and the store of the home page. The address, coordinates and hours
 * are those of `base/stores/`, the same the `/stores` page shows (BLD-693); without an answer the
 * markup has no street, not an old one.
 */
export const SiteJsonLd = async () => {
  const locale = await getLocale();
  const stores = (await getStores().catch(() => undefined))?.data.result ?? [];

  return <JsonLd data={siteJsonLd(locale, stores)} />;
};
