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
import { toLanguage } from '@/lib/catalogTree';
import { categoryHref } from '@/lib/urls';
import { getBlockProducts, getCategoryData } from '@/lib/catalogData';
import { LinkedProductsSection } from '@/modules/product';
import { getBrands } from '@/utils/api/requests';

import { CategoryChips } from '../_components/CategoryChips';
import { FilterPageLinks } from '../_components/FilterPageLinks';
import { getCachedBrandsOfCategory, getCatalogFilters } from '../_lib/catalogFilters';

interface Props {
  params: Promise<{ id: string }>;
  /** `?page=N`: the page of the list, rendered on the server too */
  searchParams?: Promise<{ page?: string }>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id } = await params;
  const page = parsePage((await searchParams)?.page);
  const language = toLanguage(await getLocale());
  const categoryResponse = await orNotFound(getCategoryData(id, language));
  const category = categoryResponse.data.result;

  return categoryMetadata({ source: category, page });
}

const CategoryPage = async ({ params, searchParams }: Props) => {
  const { id } = await params;
  const page = parsePage((await searchParams)?.page);
  const t = await getTranslations();
  // a category that does not exist is a real 404 (the API answers 4xx; it was a 500 before)
  const language = toLanguage(await getLocale());
  const categoryResponse = await orNotFound(getCategoryData(id, language));
  const category = categoryResponse.data.result;

  // a category without a name must not be shown with an empty title and H1
  if (!category?.name) return notFound();

  // only the brands that have products in this category (BLD-539), not all the brands of the shop
  const itemCategoryIds = category.sub_categories.flatMap((sub) =>
    (sub.product_item_categories ?? []).map((item) => item.id)
  );
  // the page of products (`?page=N`) is in the HTML: the crawler sees the products and their links
  // the API has no sorting by sales: the ones with the best rating are the closest to it
  const popularFilter = { category: +id, sort_by: 'rating', page_size: 12 };
  const [brands, initialProducts, popular] = await Promise.all([
    itemCategoryIds.length
      ? getCachedBrandsOfCategory(itemCategoryIds, language)
      : getBrands().then((response) => response.data.result ?? []),
    getInitialProducts({ category: +id }, page),
    getBlockProducts(popularFilter, language)
  ]);

  return (
    <div>
      <MobileHeader />
      <BaseLayout className='mt-2 space-y-4 md:mt-4 md:space-y-6'>
        <Breadcrumbs
          items={[
            { name: t('Catalog'), path: '/catalog' },
            { name: category.name, path: categoryHref(category) }
          ]}
        />
        <h1 className='text-lg leading-8 font-bold md:text-2xl lg:text-3xl'>{category.name}</h1>
        <CategoryChips
          hrefOf={(sub) => categoryHref(category, sub)}
          items={category.sub_categories}
        />
        <FilterPageLinks id={+id} level='category' />
        {/* all products of the category, with the price and brand filters */}
        <ProductListJsonLd page={page} products={initialProducts} />
        <ProductFilterPaginated
          banner={
            <Suspense>
              <BannerCarousel bare category={[id]} placement='catalog' />
            </Suspense>
          }
          attributeCategoryIds={itemCategoryIds}
          filters={getCatalogFilters(t, brands)}
          initialPage={page}
          initialProducts={initialProducts}
          queries={{ category: +id }}
          hideCategories
        />
        {page === 1 && (
          <LinkedProductsSection
            filter={popularFilter}
            initial={popular}
            title={t('Popular products')}
          />
        )}
        <CategoryDescription html={category.description} />
      </BaseLayout>
    </div>
  );
};

export default CategoryPage;
