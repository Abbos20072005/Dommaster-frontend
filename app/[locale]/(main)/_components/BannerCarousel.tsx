import { getLocale } from 'next-intl/server';
import { unstable_cache } from 'next/cache';

import { BannerSlider } from '@/components/BannerSlider/BannerSlider';
import { BaseLayout } from '@/components/layout';
import {
  brandNameById,
  brandSlugById,
  catalogNameByLeaf,
  catalogPathByLeaf,
  productSlugById,
  toLanguage
} from '@/lib/catalogTree';
import { brandHref, productHref } from '@/lib/urls';
import { getBanners } from '@/utils/api/requests';

import { PersonalBanners } from './PersonalBanners';

interface Props {
  /** the place on the site: the top of the home page by default, `catalog` for the category pages */
  placement?: BannerPlacement;
  /** no own page padding: the carousel lies inside a layout that already has it */
  bare?: boolean;
  /** the ids of the open category, sub-category and item category (BLD-779) */
  category?: string[];
}

const CATEGORY_MODELS = ['productcategory', 'productsubcategory', 'productitemcategory'];

/**
 * The readable address (BLD-243) of what a product, brand or category banner opens: the admin
 * saves only its id. `null` keeps the old way (the id address, which the site redirects once).
 */
const resolveHref = async (banner: Banner, language: 'ru' | 'uz'): Promise<string | null> => {
  const info = banner.content_type_info;

  if (!info) return null;

  try {
    if (banner.link_type === 'brand') {
      const slug = await brandSlugById(info.id, language);
      return slug ? brandHref({ id: info.id, slug }) : null;
    }
    if (banner.link_type === 'product') {
      const slug = await productSlugById(info.id, language);
      return slug ? productHref({ id: info.id, slug }) : null;
    }
    if (banner.link_type === 'category') {
      return await catalogPathByLeaf(info.model, info.id, language);
    }
  } catch {
    // a failed lookup must not hide the banner: it keeps the id address
  }

  return null;
};

/**
 * What a banner opens, by name, for its `alt` (BLD-675): the admin names the banners `Home 1`,
 * `Home 2`, which tells a visitor who cannot see the picture nothing. `null`: the title stays.
 */
const resolveAlt = async (banner: Banner, language: 'ru' | 'uz'): Promise<string | null> => {
  const info = banner.content_type_info;

  if (!info) return null;

  try {
    if (banner.link_type === 'brand') return await brandNameById(info.id, language);
    if (banner.link_type === 'category')
      return await catalogNameByLeaf(info.model, info.id, language);
  } catch {
    // a failed lookup must not hide the banner
  }

  return null;
};

/**
 * The banners of a place with the readable address of each, kept for two minutes per place and
 * language: the page does not wait for the API on every visit (the first picture is the LCP of the
 * home page, BLD-395). The language goes in as a header, so nothing in here reads the request.
 */
const getCachedBanners = unstable_cache(
  async (placement: BannerPlacement, language: 'ru' | 'uz') => {
    const response = await getBanners({
      config: {
        headers: { 'Accept-Language': language },
        params: { placement, platform: 'site' }
      }
    });

    return Promise.all(
      response.data.result.map(async (banner) => ({
        ...banner,
        resolved_href: await resolveHref(banner, language),
        resolved_alt: await resolveAlt(banner, language)
      }))
    );
  },
  ['banners'],
  { revalidate: 120 }
);

export const BannerCarousel = async ({ placement = 'home_top', bare, category }: Props) => {
  const language = toLanguage(await getLocale());
  const all = await getCachedBanners(placement, language);
  // a category page does not show the banner of another category
  const banners = category
    ? all.filter(
        ({ link_type, content_type_info: info }) =>
          link_type !== 'category' ||
          (info && category[CATEGORY_MODELS.indexOf(info.model)] === String(info.id))
      )
    : all;

  // no banner — no place for it either
  if (!banners.length) return null;

  const slider =
    placement === 'home_top' ? (
      <PersonalBanners initial={banners} />
    ) : (
      <BannerSlider banners={banners} />
    );

  if (bare) return <div className='overflow-hidden'>{slider}</div>;

  return <BaseLayout className='overflow-hidden'>{slider}</BaseLayout>;
};
