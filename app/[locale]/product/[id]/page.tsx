import type { Metadata } from 'next';

import { getLocale, getTranslations } from 'next-intl/server';
import { unstable_cache } from 'next/cache';
import { headers } from 'next/headers';
import { notFound, permanentRedirect } from 'next/navigation';
import React, { cache } from 'react';

import { JsonLd } from '@/components/JsonLd';
import { isPhoneUserAgent } from '@/lib/device';
import { BaseLayout, MobileHeader } from '@/components/layout';
import { goneProductPath, toLanguage } from '@/lib/catalogTree';
import { breadcrumbJsonLd, productJsonLd } from '@/lib/jsonLd';
import { withLocale } from '@/lib/localePath';
import { orNotFound } from '@/lib/orNotFound';
import { formatPrice } from '@/lib/utils';
import { DESCRIPTION_LIMIT, metaOverride, productTitle, shortName, TITLE_LIMIT } from '@/lib/seo';
import { brandHref, categoryCrumbs, categoryHref, hasBrand, productIdFromParam } from '@/lib/urls';
import { getBlockProducts } from '@/lib/catalogData';
import { forCards } from '@/lib/productCards';
import { LinkedProductsSection } from '@/modules/product';
import { getProductById, getProducts } from '@/utils/api/requests';

import {
  ProductBody,
  ProductHeader,
  ProductHydrate,
  ProductLinks,
  ProductViewTracker,
  RecentlyViewedProducts,
  SameCategoryProducts
} from './_components';

interface Props {
  params: Promise<{ id: string }>;
}

/**
 * One request for the metadata and the page. A product that does not exist is a 404. The address
 * is `/product/{slug}-{id}` (BLD-243): the id at its end finds the product, and any other form of
 * the address (the old `/product/{id}`, a slug of the other language, an old slug) leads to the
 * right one.
 */
const getProduct = cache(async (param: string) => {
  const id = productIdFromParam(param);
  if (!id) notFound();
  const product = (
    await orNotFound(getProductById({ id }), async () => {
      // a product that is gone leads to its category, not to a 404 (BLD-645)
      const locale = await getLocale();
      const category = await goneProductPath(Number(id), toLanguage(locale));
      if (category) permanentRedirect(withLocale(category, locale));
    })
  ).data.result;
  if (!product?.id) notFound();
  if (product.slug && product.slug !== param) {
    permanentRedirect(withLocale(`/product/${product.slug}`, await getLocale()));
  }
  return product;
});

/** how many neighbours the page asks for: the carousel shows 12, and one of them may be this product */
const SAME_CATEGORY_SIZE = 13;

/**
 * The other products of a third-level category, kept for five minutes per language: the block
 * "Другие товары из этой категории" is drawn with them on the server (BLD-426).
 */
const getSameCategory = unstable_cache(
  async (itemCategory: number, language: 'ru' | 'uz') => {
    const response = await getProducts({
      data: { item_category: itemCategory, page_size: SAME_CATEGORY_SIZE },
      config: { headers: { 'Accept-Language': language } }
    });
    return response.data;
  },
  ['product-same-category'],
  { revalidate: 300 }
);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = await getTranslations();
  const { id: param } = await params;
  const product = await getProduct(param);
  const override = metaOverride(product);
  // up to 60 characters (BLD-645): the suffix gets shorter, then goes, then the name is shortened
  // (BLD-688). A meta title that is a long copy of the name, or the beginning of it (the database
  // cut the name and lost the size), was filled in by the database, not written: it is not used
  const own = override.title?.absolute;
  const generated =
    !!own &&
    ((own === product.name && own.length > TITLE_LIMIT) ||
      (own.length < product.name.length && product.name.startsWith(own.replace(/[…\s]+$/, ''))));
  const title =
    (own && !generated ? own : null) ??
    productTitle(
      product.name,
      t('Product meta title', { name: product.name }),
      hasBrand(product.brand) ? product.brand.name : undefined
    );
  const price = formatPrice(product.discount_price ?? product.price);
  const full = t('metadata.product.description', { name: product.name, price });
  const description =
    override.description ??
    (full.length <= DESCRIPTION_LIMIT
      ? full
      : t('metadata.product.shortDescription', {
          name: shortName(product.name, 100),
          price
        }));
  const image = product.images[0]?.image;

  return {
    title: { absolute: title },
    description,
    // the card of the link (messengers, social networks): this product, not the site
    openGraph: {
      title,
      description,
      // no `type` here: Next.js has no `product` type; the tag is in the page (BLD-675)
      ...(image ? { images: [{ url: image, alt: product.name }] } : {})
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(image ? { images: [image] } : {})
    }
  };
}

const ProductPage = async ({ params }: Props) => {
  const { id: param } = await params;
  const product = await getProduct(param);
  const id = String(product.id);
  const [category, subCategory, itemCategory] = categoryCrumbs(product.breadcrumbs);
  const locale = await getLocale();
  // a failed request must not break the product page: the block then loads in the browser
  const brand = hasBrand(product.brand) ? product.brand : null;
  const brandFilter = brand ? { brand: brand.id, page_size: SAME_CATEGORY_SIZE } : null;
  const [sameCategory, sameBrand] = await Promise.all([
    itemCategory ? getSameCategory(itemCategory.id, toLanguage(locale)).catch(() => null) : null,
    brandFilter ? getBlockProducts(brandFilter, toLanguage(locale)) : null
  ]);
  const t = await getTranslations();

  return (
    <>
      {/* first: the page is rendered with this product in the HTML (name, price, description) */}
      <ProductHydrate id={id} product={product} />
      {/* React puts these into <head>; `og:type` of a product is not in the Next.js metadata types */}
      <meta property='og:type' content='product' />
      <meta
        property='product:price:amount'
        content={String(product.discount_price ?? product.price)}
      />
      <meta property='product:price:currency' content='UZS' />
      <JsonLd
        data={[
          productJsonLd(product, locale),
          breadcrumbJsonLd(
            [
              { name: t('Home'), path: '/' },
              { name: t('Catalog'), path: '/catalog' },
              { name: category?.name, path: category && categoryHref(category) },
              {
                name: subCategory?.name,
                path: category && subCategory && categoryHref(category, subCategory)
              },
              {
                name: itemCategory?.name,
                path:
                  category &&
                  subCategory &&
                  itemCategory &&
                  categoryHref(category, subCategory, itemCategory)
              },
              { name: product.name }
            ],
            locale
          )
        ]}
      />
      <MobileHeader />
      <BaseLayout className='mt-2 md:mt-4'>
        <ProductViewTracker />
        <ProductHeader />
        <ProductBody phone={isPhoneUserAgent((await headers()).get('user-agent'))} />
        <ProductLinks />
        <SameCategoryProducts initial={forCards(sameCategory)} />
        {brand && brandFilter && (
          <LinkedProductsSection
            excludeId={product.id}
            filter={brandFilter}
            href={brandHref(brand)}
            initial={forCards(sameBrand)}
            title={t('More products from the brand', { brand: brand.name })}
          />
        )}
        <RecentlyViewedProducts />
      </BaseLayout>
    </>
  );
};

export default ProductPage;
