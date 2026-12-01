import type { Metadata } from 'next';

import { getLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import React, { Suspense } from 'react';

import { BannerCarousel } from '@/app/[locale]/(main)/_components/BannerCarousel';
import { CategoryDescription } from '@/components/CategoryDescription';
import { JsonLd } from '@/components/JsonLd';
import { BaseLayout, MobileHeader } from '@/components/layout';
import { breadcrumbJsonLd } from '@/lib/jsonLd';
import { ProductFilterPaginated } from '@/components/ProductFilterPaginated';
import {
  getInitialProducts,
  parsePage
} from '@/components/ProductFilterPaginated/getInitialProducts';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb';
import { orNotFound } from '@/lib/orNotFound';
import { categoryMetadata } from '@/lib/categoryMeta';
import { categoryHref } from '@/lib/urls';
import { getSubCategoryById } from '@/utils/api/requests';

import { CategoryChips } from '../../_components/CategoryChips';
import { FilterPageLinks } from '../../_components/FilterPageLinks';
import { getBrandsOfItemCategories, getCatalogFilters } from '../../_lib/catalogFilters';

interface Props {
  params: Promise<{ id: string; subId: string }>;
  /** `?page=N`: the page of the list, rendered on the server too */
  searchParams?: Promise<{ page?: string }>;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { subId } = await params;
  const page = parsePage((await searchParams)?.page);
  const subCategoryResponse = await orNotFound(getSubCategoryById({ id: subId }));
  const subCategory = subCategoryResponse.data.result;

  // none of its item categories has a product: the page is empty (same rule as the sitemap, BLD-461)
  const isEmpty = !(subCategory?.product_item_categories ?? []).some(
    (item) => item.product_amount !== 0
  );

  return {
    ...(await categoryMetadata({ source: subCategory, page })),
    ...(isEmpty ? { robots: { index: false, follow: true } } : {})
  };
}

const SubCategoryPage = async ({ params, searchParams }: Props) => {
  const t = await getTranslations();
  const { id, subId } = await params;
  const page = parsePage((await searchParams)?.page);
  const subCategoryResponse = await orNotFound(getSubCategoryById({ id: subId }));
  const subCategory = subCategoryResponse.data.result;

  if (!subCategory) return notFound();

  // [category, sub-category]: the levels of the address (the category has the id of the address)
  const crumbs = (subCategory.breadcrumbs ?? []).slice(0, 2).map((crumb) => ({
    id: crumb.id,
    slug: crumb.slug
  }));
  const parentHref = crumbs[0] ? categoryHref(crumbs[0]) : `/category/${id}`;

  const initialProducts = await getInitialProducts({ sub_category: +subId }, page);

  // only the brands that have products in this sub-category
  const brands = await getBrandsOfItemCategories(
    subCategory.product_item_categories.map((itemCategory) => itemCategory.id)
  );

  return (
    <div>
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: t('Catalog'), path: '/catalog' },
            { name: subCategory.breadcrumbs?.[0]?.name, path: parentHref },
            { name: subCategory.name, path: categoryHref(...crumbs) }
          ],
          await getLocale()
        )}
      />
      <MobileHeader />
      <BaseLayout className='mt-2 space-y-4 md:mt-4 md:space-y-6'>
        <Breadcrumb className='mb-2 md:mb-4'>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href='/catalog'>{t('Catalog')}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href={parentHref}>{subCategory.breadcrumbs?.[0].name}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{subCategory.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className='text-lg leading-8 font-bold md:text-2xl lg:text-3xl'>{subCategory.name}</h1>
        <CategoryChips
          hrefOf={(item) => categoryHref(...crumbs, item)}
          items={subCategory.product_item_categories}
        />
        <FilterPageLinks id={+subId} level='sub_category' />
        {/* all products of the sub-category, with the price and brand filters */}
        <ProductFilterPaginated
          banner={
            <Suspense>
              <BannerCarousel bare placement='catalog' />
            </Suspense>
          }
          attributeCategoryIds={subCategory.product_item_categories.map((item) => item.id)}
          filters={getCatalogFilters(t, brands)}
          initialPage={page}
          initialProducts={initialProducts}
          queries={{ sub_category: +subId }}
          hideCategories
        />
        <CategoryDescription html={subCategory.description} />
      </BaseLayout>
    </div>
  );
};

export default SubCategoryPage;
