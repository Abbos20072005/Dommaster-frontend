import type { Metadata } from 'next';

import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ProductListJsonLd } from '@/components/ProductListJsonLd';
import { getLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import React, { Suspense } from 'react';

import { BannerCarousel } from '@/app/[locale]/(main)/_components/BannerCarousel';
import { CategoryDescription } from '@/components/CategoryDescription';
import { BaseLayout, MobileHeader } from '@/components/layout';
import { ProductFilterPaginated } from '@/components/ProductFilterPaginated';
import {
  getInitialProducts,
  parsePage
} from '@/components/ProductFilterPaginated/getInitialProducts';
import { orNotFound } from '@/lib/orNotFound';
import { categoryMetadata } from '@/lib/categoryMeta';
import { categoryHref } from '@/lib/urls';
import { getItemCategoryBrands, getItemCategoryData } from '@/lib/catalogData';
import { toLanguage } from '@/lib/catalogTree';

import { FilterPageLinks } from '../../../_components/FilterPageLinks';

interface Props {
  params: Promise<{ id: string; subId: string; itemId: string }>;
  /** `?page=N`: the page of the list, rendered on the server too */
  searchParams?: Promise<{ page?: string }>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { itemId } = await params;
  const page = parsePage((await searchParams)?.page);
  const language = toLanguage(await getLocale());
  const itemCategoryResponse = await orNotFound(getItemCategoryData(itemId, language));
  const itemCategory = itemCategoryResponse.data.result;

  return {
    ...(await categoryMetadata({ source: itemCategory, page })),
    // an empty category shows "no products found": it is not worth indexing (BLD-461, F3)
    ...(itemCategory?.product_amount === 0 ? { robots: { index: false, follow: true } } : {})
  };
}

const ItemCategoryPage = async ({ params, searchParams }: Props) => {
  const { id, subId, itemId } = await params;
  const page = parsePage((await searchParams)?.page);
  const t = await getTranslations();
  // the category first: one that does not exist is a 404, not a 500 of the brands request
  const language = toLanguage(await getLocale());
  const itemCategoryResponse = await orNotFound(getItemCategoryData(itemId, language));
  const itemCategory = itemCategoryResponse.data.result;
  // const salesResponse = await getSales();
  // const sales = salesResponse.data.result;

  if (!itemCategory) return notFound();

  const [brandsResponse, initialProducts] = await Promise.all([
    getItemCategoryBrands(itemId, language),
    getInitialProducts({ item_category: +itemId }, page)
  ]);
  const brands = brandsResponse.data.result || [];

  // [category, sub-category, item category]: the levels of the address
  const crumbs = (itemCategory.breadcrumbs ?? []).slice(0, 3).map((crumb) => ({
    id: crumb.id,
    slug: crumb.slug
  }));

  const filters: Filter[] = [
    {
      request_var: 'price',
      type: 'SLIDER',
      name: t('Price'),
      filter_items: [],
      from: 0,
      to: 100000000
    },
    {
      name: t('Brands'),
      type: 'RADIO',
      request_var: 'brand',
      filter_items: brands.map((brand) => ({
        value: String(brand.id),
        label: brand.name
      }))
    }
    // {
    //   name: t('Sales'),
    //   type: 'RADIO',
    //   request_var: 'sale_id',
    //   filter_items: sales.map((sale) => ({
    //     value: String(sale.id),
    //     label: sale.name
    //   }))
    // }
  ];

  return (
    <div>
      <MobileHeader />
      <BaseLayout className='mt-2 space-y-4 md:mt-4 md:space-y-8'>
        <Breadcrumbs
          items={[
            { name: t('Catalog'), path: '/catalog' },
            {
              name: itemCategory.breadcrumbs?.[0]?.name,
              path: categoryHref(...crumbs.slice(0, 1))
            },
            {
              name: itemCategory.breadcrumbs?.[1]?.name,
              path: categoryHref(...crumbs.slice(0, 2))
            },
            { name: itemCategory.name, path: categoryHref(...crumbs) }
          ]}
        />
        <h1 className='text-lg leading-8 font-bold md:text-2xl lg:text-3xl'>{itemCategory.name}</h1>
        <FilterPageLinks id={+itemId} level='item_category' />
        <ProductListJsonLd page={page} products={initialProducts} />
        <ProductFilterPaginated
          banner={
            <Suspense>
              <BannerCarousel bare category={[id, subId, itemId]} placement='catalog' />
            </Suspense>
          }
          filters={filters}
          initialPage={page}
          initialProducts={initialProducts}
          queries={{ item_category: +itemId }}
          hideCategories
        />
        <CategoryDescription html={itemCategory.description} />
      </BaseLayout>
    </div>
  );
};

export default ItemCategoryPage;
