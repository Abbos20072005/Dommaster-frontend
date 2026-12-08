import type { Metadata } from 'next';

import { getLocale, getTranslations } from 'next-intl/server';
import { notFound, permanentRedirect } from 'next/navigation';
import { cache } from 'react';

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
import { Link } from '@/i18n/navigation';
import { orNotFound } from '@/lib/orNotFound';
import { cached, matchBrandSlug, toLanguage, type Language } from '@/lib/catalogTree';
import { withLocale } from '@/lib/localePath';
import { hasText, sanitizeHtml } from '@/lib/sanitizeHtml';
import { priceTitle } from '@/lib/categoryMeta';
import { htmlToText, metaOverride, shareCards } from '@/lib/seo';
import { categoryHref } from '@/lib/urls';
import { getBrandById, getProducts } from '@/utils/api/requests';

interface Props {
  params: Promise<{ id: string }>;
  /** `?page=N`: the page of the list, rendered on the server too */
  searchParams?: Promise<{ page?: string }>;
}

/**
 * The item categories of the brand's products (up to 100 of them are looked at), the biggest
 * first, and the main category most of them belong to (for the title). Kept for ten minutes.
 */
const getBrandCategories = async (brandId: number, language: Language) => {
  try {
    const { data } = await cached(
      `brand-products:${language}:${brandId}`,
      () =>
        getProducts({
          data: { brand: brandId, page_size: 100 },
          config: { headers: { 'Accept-Language': language } }
        }),
      10 * 60 * 1000
    );
    const byHref = new Map<string, { name: string; href: string; count: number }>();

    for (const product of data.result.content ?? []) {
      const [category, subCategory, itemCategory] = product.breadcrumbs ?? [];
      if (!category || !subCategory || !itemCategory?.name) continue;
      const href = categoryHref(category, subCategory, itemCategory);
      const existing = byHref.get(href);
      if (existing) existing.count += 1;
      else byHref.set(href, { name: itemCategory.name, href, count: 1 });
    }

    const mains = new Map<string, number>();
    for (const product of data.result.content ?? []) {
      const name = product.breadcrumbs?.[0]?.name;
      if (name) mains.set(name, (mains.get(name) ?? 0) + 1);
    }

    return {
      list: [...byHref.values()].sort((a, b) => b.count - a.count).slice(0, 12),
      main: [...mains].sort((a, b) => b[1] - a[1])[0]?.[0]
    };
  } catch {
    return { list: [], main: undefined };
  }
};

/**
 * One lookup for the metadata and the page. The address is `/brand/{slug}` (BLD-243); the slug
 * of the other language, an old numeric address or any other form leads to the right one.
 */
const getBrand = cache(async (param: string) => {
  const slug = decodeURIComponent(param);
  let id: string | number = slug;
  if (!/^\d+$/.test(slug)) {
    const match = await matchBrandSlug(slug, toLanguage(await getLocale()));
    if (!match) notFound();
    id = match.id;
  }
  const brand = (await orNotFound(getBrandById({ id }))).data.result;
  if (!brand?.id) notFound();
  if (brand.slug && brand.slug !== slug) {
    permanentRedirect(withLocale(`/brand/${brand.slug}`, await getLocale()));
  }
  return brand;
});

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const brand = await getBrand((await params).id);
  if (!brand?.name) return {};
  const t = await getTranslations();
  const page = parsePage((await searchParams)?.page);
  // from the 2nd page of the list the title and the description end with the page number (BLD-461)
  const suffix = page > 1 ? ` — ${t('metadata.page', { page })}` : '';

  // the brand's own text when the admin panel has one, else a template (not the home page text)
  const override = metaOverride(brand);
  let own = override.title?.absolute;
  if (!own) {
    const { main } = await getBrandCategories(brand.id, toLanguage(await getLocale()));
    own = await priceTitle(brand.name, main, suffix);
  }
  const title = `${own}${suffix}`;
  const description = `${
    override.description ||
    htmlToText(brand.description) ||
    t('Brand meta description', { brand: brand.name })
  }${suffix}`;

  return {
    // `absolute`: the title already ends with the site name; the global suffix is not added
    // (it repeated "купить в Ташкенте" and, in uz, held the forbidden claim "best prices")
    title: { absolute: title },
    description,
    ...shareCards({ title, description, image: brand.image })
  };
}

const SearchPage = async ({ params, searchParams }: Props) => {
  const t = await getTranslations();
  const brand = await getBrand((await params).id);
  const page = parsePage((await searchParams)?.page);
  // the page of products (`?page=N`) is in the HTML, as on the category pages; the categories of
  // the brand are those of its products (the API has no such list)
  const [initialProducts, { list: categories }] = await Promise.all([
    getInitialProducts({ brand: brand.id }, page),
    getBrandCategories(brand.id, toLanguage(await getLocale()))
  ]);
  const description = sanitizeHtml(brand.description);
  // const salesResponse = await getSales();
  // const sales = salesResponse.data.result;

  const filters: Filter[] = [
    {
      request_var: 'price',
      type: 'SLIDER',
      name: t('Price'),
      filter_items: [],
      from: 0,
      to: 100000000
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
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: t('Home'), path: '/' },
            { name: t('Brands'), path: '/brands' },
            { name: brand.name }
          ],
          await getLocale()
        )}
      />
      <MobileHeader />
      <BaseLayout className='mt-2 md:mt-4'>
        <Breadcrumb className='mb-2 md:mb-4'>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href='/'>{t('Home')}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href='/brands'>{t('Brands')}</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{brand.name}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className='mb-4 font-bold sm:text-lg md:text-2xl'>{brand.name}</h1>
        {/* the short text of the brand (BLD-248): limited HTML like the category text, nothing when empty */}
        {hasText(description) && (
          <div
            className='prose prose-sm md:prose-base mb-4 max-w-none'
            dangerouslySetInnerHTML={{ __html: description }}
          />
        )}
        {categories.length > 0 && (
          <nav aria-label={t('Categories')} className='mb-4 flex flex-wrap gap-2'>
            {categories.map((category) => (
              <Link
                href={category.href}
                key={category.href}
                className='border-border hover:bg-muted rounded-full border bg-white px-3.5 py-1.5 text-sm'
              >
                {category.name}
              </Link>
            ))}
          </nav>
        )}
        <ProductFilterPaginated
          filterDefaultValues={{ brand: brand.id }}
          filters={filters}
          initialPage={page}
          initialProducts={initialProducts}
          queries={{ brand: brand.id }}
        />
      </BaseLayout>
    </div>
  );
};

export default SearchPage;
