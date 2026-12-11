import { getLocale } from 'next-intl/server';

import { JsonLd } from '@/components/JsonLd';
import { itemListJsonLd } from '@/lib/jsonLd';

/** The page size of the server lists (`getInitialProducts`): the positions of `?page=N` go on from it */
const PAGE_SIZE = 20;

/**
 * The ItemList of the products a list page has in its HTML (BLD-687). Nothing when the list did
 * not load: the markup must name only what the page shows.
 */
export const ProductListJsonLd = async ({
  products,
  page = 1
}: {
  products?: ProductsResponse;
  page?: number;
}) => {
  const data = itemListJsonLd(
    products?.result?.content ?? [],
    await getLocale(),
    (page - 1) * PAGE_SIZE
  );

  return data ? <JsonLd data={data} /> : null;
};
