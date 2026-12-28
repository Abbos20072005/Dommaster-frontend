/**
 * Every old address leads to the final page with ONE redirect (BLD-243, BLD-683, BLD-684): the
 * proxy finds the language AND the current slug at once. Without this the proxy put the language
 * first and the page then moved to the current slug — two hops, and Google keeps the old address.
 */
import {
  brandLastPage,
  catalogPathByIds,
  catalogPathByLeaf,
  matchBrandSlug,
  matchCatalogSlugs,
  nearestBrandPath,
  nearestCatalogPath,
  newsSlugByStem,
  productSlugById,
  resolveAddress,
  toLanguage,
  type Language
} from './catalogTree';
import { matchFilterPage } from './filterPages';
import { splitLocale, withLocale } from './localePath';
import { productIdFromParam } from './urls';

/** the parameters of the ads stay with a redirect that drops the ones of the list */
const TRACKING = /^(utm_\w+|gclid|yclid|fbclid)$/;

/** the levels of the catalog, by the number of slugs in the address */
const LEVELS = [
  { type: 'category', model: 'productcategory' },
  { type: 'sub_category', model: 'productsubcategory' },
  { type: 'item_category', model: 'productitemcategory' }
] as const;

/** the deleted «ДУБЛЬ» products and the ones that stayed (BLD-777, BLD-779) */
const DUPLICATES: Record<string, number> = {
  9612: 9592,
  10215: 10214,
  10313: 11176,
  10314: 11177,
  10315: 11178,
  10316: 11179,
  10317: 11180,
  10318: 11181,
  10319: 11182,
  10320: 11183,
  10321: 11184,
  10322: 11185,
  10323: 11186,
  10960: 10945,
  10961: 10953
};

/** a section that moved in the catalog tree, by its Russian slugs (BLD-779) */
const MOVED: Record<string, string> = {
  'santehnika/polotentsesushiteli':
    'inzhenernye-sistemy/otoplenie/polotentsesushiteli-dlya-vannoy-komnaty'
};

/** brands whose address changed */
const MOVED_BRANDS: Record<string, string> = {
  schneider: 'schneider-electric',
  nura: 'nura-electric'
};

/** deleted products the backend no longer knows, by id: the section with the same goods */
const SHOWERS = 'santehnika/smesiteli-i-dushevoe-oborudovanie';
const DELETED: Record<string, string> = {
  10789: `${SHOWERS}/smesiteli-dlya-vanny`,
  10849: `${SHOWERS}/dushevye-sistemy-so-smesitelem`,
  10863: `${SHOWERS}/dushevye-sistemy-so-smesitelem`
};

export type OldAddress = { pathname: string; search: string } | { gone: Language } | null;

const decode = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

/** `/product/{segment}`, `/blogs/{segment}`: the backend knows where any form of the address leads */
const articleTarget = async (
  section: 'product' | 'blogs',
  segment: string,
  language: Language
): Promise<string | 'gone' | null> => {
  const original = section === 'product' && DUPLICATES[productIdFromParam(segment) ?? ''];
  if (original) {
    // a hidden original has no page yet: the address goes on to the category, as any gone product
    const slug = await productSlugById(original, language).catch(() => null);
    if (slug) return `/product/${slug}`;
  }
  const replacement = section === 'product' && DELETED[productIdFromParam(segment) ?? ''];
  if (replacement) {
    return (await matchCatalogSlugs(replacement.split('/'), language))?.path ?? null;
  }
  if (section === 'blogs') {
    const slug = await newsSlugByStem(segment, language);
    if (slug && slug !== segment) return `/blogs/${slug}`;
  }
  const type = section === 'product' ? 'product' : 'news';
  const found = await resolveAddress(type, segment, language);
  if (!found) return null;
  if (found.status === 'gone') {
    const { redirect } = found;
    if (!redirect) return 'gone';
    // the tree did not load: leave the address to the page, a failed request must not be a 410
    return redirect.type === 'item_category' && redirect.id
      ? catalogPathByLeaf('productitemcategory', redirect.id, language)
      : null;
  }
  return found.status !== 'not_found' && found.slug ? `/${section}/${found.slug}` : null;
};

/** `/catalog/…`: the slug of the other language, a filter page or a slug the admin changed */
const catalogTarget = async (asked: string[], language: Language) => {
  const slugs = MOVED[asked.join('/')]?.split('/') ?? asked;
  const match = await matchCatalogSlugs(slugs, language);
  if (match) return match.path;
  const filterPage = await matchFilterPage(slugs, language);
  if (filterPage) return filterPage.path;

  const level = LEVELS[slugs.length - 1];
  if (!level) return null;
  const found = await resolveAddress(level.type, slugs.at(-1)!, language);
  if (found?.id && found.status !== 'not_found') {
    return catalogPathByLeaf(level.model, found.id, language);
  }

  // a copy of a section (`…-2`) was removed, or a lowest section: the one that stayed, or the
  // section above it. A section of the second level that is gone has nothing close enough
  const last = slugs.at(-1)!;
  const original = last.replace(/-2$/, '');
  if (original !== last) {
    const kept = await matchCatalogSlugs([...slugs.slice(0, -1), original], language);
    if (kept) return kept.path;
  }
  return slugs.length === 3
    ? ((await matchCatalogSlugs(slugs.slice(0, 2), language))?.path ?? null)
    : null;
};

/** `/brand/{id or slug}`; `id` is for the check of `?page=` */
const brandTarget = async (asked: string, language: Language) => {
  const segment = MOVED_BRANDS[asked] ?? asked;
  if (/^\d+$/.test(segment)) {
    const path = await nearestBrandPath(Number(segment), language);
    return { path, id: path === '/brands' ? null : Number(segment) };
  }
  const match = await matchBrandSlug(segment, language);
  if (match) return { path: `/brand/${match.slug}`, id: match.id };
  const found = await resolveAddress('brand', segment, language);
  return found?.slug && found.status !== 'not_found'
    ? { path: `/brand/${found.slug}`, id: found.id }
    : { path: null, id: null };
};

/**
 * Where the address leads, or `null` when it is already the final one (or nothing is known about
 * it: the page then answers, with a 404 if so). The language of the address (`/uz/…`) is kept; an
 * address without one is Russian whatever the cookie says (BLD-488).
 */
export const findOldAddress = async (pathname: string, search: string): Promise<OldAddress> => {
  const { locale, path } = splitLocale(pathname);
  const language = pathname !== path ? toLanguage(locale) : 'ru';
  const [, section, ...rest] = (path.replace(/\/+$/, '') || '/').split('/');
  const slugs = rest.map(decode);
  const params = new URLSearchParams(search);
  const before = params.toString();
  let target: string | null = null;

  if ((section === 'product' || section === 'blogs') && slugs.length === 1) {
    const found = await articleTarget(section, slugs[0], language);
    if (found === 'gone') return { gone: language };
    target = found;
  } else if (section === 'category' && slugs.length <= 3 && slugs.every((id) => /^\d+$/.test(id))) {
    if (!slugs.length) return null;
    const ids = slugs.map(Number);
    target = (await catalogPathByIds(ids, language)) ?? (await nearestCatalogPath(ids, language));
    // `?brand=` repeated the id of the brand in the old addresses
    params.delete('brand');
  } else if (section === 'catalog' && slugs.length) {
    target = await catalogTarget(slugs, language);
  } else if (section === 'brand' && slugs.length === 1) {
    const brand = await brandTarget(slugs[0], language);
    target = brand.path;
    if (target === '/brands') {
      // a brand that is gone: the page and the filters of its list mean nothing in the list of brands
      for (const key of [...params.keys()]) if (!TRACKING.test(key)) params.delete(key);
    } else if (target) {
      params.delete('brand');
      // a page after the last one leads to the first page of the brand, not to a 404 (BLD-684)
      const page = Number(params.get('page'));
      if (brand.id && page > 1) {
        const last = await brandLastPage(brand.id, language);
        if (last && page > last) params.delete('page');
      }
    }
  }
  if (!target) return null;

  const next = withLocale(target, language);
  const changed = params.toString() !== before;
  if (!changed && decode(next) === decode(pathname)) return null;
  return { pathname: next, search: changed ? params.toString() : search };
};

const GONE_TEXTS = {
  ru: { title: 'Страница удалена | Buildex', text: 'Этой страницы больше нет.', link: 'Каталог' },
  uz: { title: "Sahifa o'chirilgan | Buildex", text: "Bu sahifa endi yo'q.", link: 'Katalog' }
};

/** the body of a 410: the product or the article is gone for good and has no page to lead to */
export const goneHtml = (language: Language) => {
  const { title, text, link } = GONE_TEXTS[language];
  return `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head><body style="font-family:sans-serif;text-align:center;padding:64px 16px"><h1>410</h1><p>${text}</p><p><a href="/${language}/catalog">${link}</a></p></body></html>`;
};
