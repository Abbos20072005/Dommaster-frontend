'use client';

import type { AxiosResponse } from 'axios';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import React from 'react';

import { useProductId } from '@/hooks';
import { categoryCrumbs, categoryHref } from '@/lib/urls';
import { ProductListSkeleton, ProductSection } from '@/modules/product';
import { getAuthorizedProductById, getProducts } from '@/utils/api/requests';

/** how many products the carousel shows */
const SIZE = 12;

interface Props {
  /**
   * The products the server already asked for (BLD-426): the block is in the HTML with its links,
   * so the search engines see the way from a product to its neighbours.
   */
  initial?: ProductsResponse | null;
}

/** Other products of the same (third-level) category as the open product. */
export const SameCategoryProducts = ({ initial }: Props) => {
  const t = useTranslations();
  const id = useProductId();

  // the same query as the page header — React Query shares the response
  const getProductByIdQuery = useQuery({
    queryKey: ['product', id],
    staleTime: 0,
    queryFn: () => getAuthorizedProductById({ id })
  });
  // breadcrumbs are [category, sub-category, item category]
  const breadcrumbs = categoryCrumbs(getProductByIdQuery.data?.data.result.breadcrumbs);
  const itemCategoryId = breadcrumbs[2]?.id;
  // the page of the category: all of its products
  const sectionHref = breadcrumbs[2]
    ? categoryHref(breadcrumbs[0], breadcrumbs[1], breadcrumbs[2])
    : '/catalog';

  const getProductsQuery = useQuery({
    queryKey: ['products', 'sameCategory', itemCategoryId],
    enabled: !!itemCategoryId,
    queryFn: () => getProducts({ data: { item_category: itemCategoryId, page_size: SIZE + 1 } }),
    // the browser still asks again (the cart and favourites of the customer)
    staleTime: 0,
    initialData: initial ? ({ data: initial } as AxiosResponse<ProductsResponse>) : undefined
  });

  const products = getProductsQuery.data?.data.result.content
    .filter((product) => product.id !== Number(id))
    .slice(0, SIZE);

  if (getProductByIdQuery.isLoading || getProductsQuery.isLoading)
    return (
      <section className='mt-8'>
        <h2 className='text-lg font-bold md:text-2xl'>{t('More products from this category')}</h2>
        <ProductListSkeleton />
      </section>
    );

  if (!products?.length) return null;

  return (
    <section className='mt-8'>
      <ProductSection
        href={sectionHref}
        products={products}
        title={
          <h2 className='text-lg font-bold md:text-2xl'>{t('More products from this category')}</h2>
        }
      />
    </section>
  );
};
