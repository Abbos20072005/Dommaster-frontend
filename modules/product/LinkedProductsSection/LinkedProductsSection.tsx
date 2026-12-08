'use client';

import type { AxiosResponse } from 'axios';

import { useQuery } from '@tanstack/react-query';
import React from 'react';

import type { Link } from '@/i18n/navigation';

import { getProducts } from '@/utils/api/requests';

import { ProductList } from '../ProductList/ProductList';
import { ProductSection } from '../ProductSection/ProductSection';

/** how many products the carousel shows */
const SIZE = 12;

interface Props {
  title: string;
  /** the filter the server asked `initial` with */
  filter: ProductRequest;
  /** the products of the server: the block and its links are in the HTML */
  initial: ProductsResponse | null;
  /** the page with all of these products */
  href?: React.ComponentProps<typeof Link>['href'];
  /** the open product itself is not shown */
  excludeId?: number;
}

/** A carousel of products that links the pages of the shop with each other (BLD-645, F6). */
export const LinkedProductsSection = ({ title, filter, initial, href, excludeId }: Props) => {
  const getProductsQuery = useQuery({
    // under `products` so that cart changes refresh `in_cart` of these cards
    queryKey: ['products', 'linked', filter],
    queryFn: () => getProducts({ data: filter }),
    // the browser still asks again (the cart and favourites of the customer)
    staleTime: 0,
    initialData: initial ? ({ data: initial } as AxiosResponse<ProductsResponse>) : undefined
  });

  const products = getProductsQuery.data?.data.result.content
    .filter((product) => product.id !== excludeId)
    .slice(0, SIZE);

  if (!products?.length) return null;

  const heading = <h2 className='text-lg font-bold md:text-2xl'>{title}</h2>;

  return (
    <section className='mt-8'>
      {href ? (
        <ProductSection href={href} products={products} title={heading} />
      ) : (
        <>
          {heading}
          <ProductList products={products} />
        </>
      )}
    </section>
  );
};
