import type { Metadata } from 'next';

import { getTranslations } from 'next-intl/server';

import { BASE_URL } from '@/utils/constants';

import { fitTitle, metaOverride, TITLE_LIMIT } from './seo';

interface Options {
  /** the category, sub-category or item category */
  source:
    | {
        name?: string | null;
        image?: string | null;
        /** the main category is the first one, the category itself is the last */
        breadcrumbs?: { name?: string | null }[] | null;
      }
    | null
    | undefined;
  /** `?page=N` of the address (1 — the first page) */
  page: number;
}

/**
 * "{name} — {main category}, prices in Tashkent | Buildex" up to 60 characters (BLD-645): the main
 * category goes first, then the words about the prices, then the site. A brand uses it too.
 */
export const priceTitle = async (name: string, main?: string | null, suffix = '') => {
  const t = await getTranslations();

  return fitTitle(
    [
      ...(main && main !== name ? [t('Category meta title', { name, parent: main })] : []),
      t('Price meta title', { name }),
      `${name} | Buildex`,
      name
    ],
    TITLE_LIMIT - suffix.length
  );
};

/**
 * The title, the description and the share cards (Open Graph, Twitter) of a category page:
 * - the share cards repeat the title and the description of the page (not the ones of the site);
 * - the card has the picture of the category, or the picture of the site when it has none;
 * - from the 2nd page of the list the title and the description end with the page number.
 */
export const categoryMetadata = async ({ source, page }: Options): Promise<Metadata> => {
  const t = await getTranslations();
  const override = metaOverride(source);
  // the title written in the admin panel is used as it is (it holds the site name already)
  const ownTitle = override.title?.absolute ?? null;
  const suffix = page > 1 ? ` — ${t('metadata.page', { page })}` : '';

  const crumbs = source?.breadcrumbs ?? [];
  const baseTitle =
    ownTitle ??
    (source?.name
      ? await priceTitle(source.name, crumbs.length > 1 ? crumbs[0]?.name : null, suffix)
      : '');
  const title = `${baseTitle}${suffix}`;
  const description = `${override.description ?? t('metadata.description')}${suffix}`;

  const image = {
    url: source?.image || `${BASE_URL}/og.jpg`,
    ...(source?.image ? {} : { width: 900, height: 600 }),
    alt: baseTitle || t('metadata.title.default')
  };

  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, images: [image], type: 'website' },
    twitter: { card: 'summary_large_image', title, description, images: [image] }
  };
};
