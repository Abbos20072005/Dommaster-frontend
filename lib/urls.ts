/**
 * The readable addresses (BLD-243): `/catalog/{category}/{sub}/{item}`, `/product/{slug}-{id}`,
 * `/brand/{slug}`. An object without a slug (an old cached answer) gets the old numeric address:
 * it is redirected to the new one, so a link never breaks.
 */

type WithSlug = { id: number; slug?: string | null };

/**
 * A slug that can stand in an address: not empty, and not the text `null` / `undefined` that a
 * backend (or a template) writes for a missing one. An address with such a word in it is a 404
 * (BLD-666: the bots asked for `/uz/catalog/{category}/null`).
 */
export const hasSlug = (slug?: string | null): slug is string =>
  !!slug && !/^(null|undefined|nan|none)$/i.test(slug.trim());

export const productHref = (product: WithSlug) =>
  `/product/${hasSlug(product.slug) ? product.slug : product.id}`;

export const brandHref = (brand: WithSlug) =>
  `/brand/${hasSlug(brand.slug) ? brand.slug : brand.id}`;

/** /blogs/{slug} ({title}-{id}, BLD-693); an article without a slug keeps the numeric address. */
export const newsHref = (news: WithSlug) => `/blogs/${hasSlug(news.slug) ? news.slug : news.id}`;

/** The address of a category of any level: `categoryHref(category, sub, item)`. */
export const categoryHref = (...levels: WithSlug[]) =>
  levels.every((level) => hasSlug(level.slug))
    ? `/catalog/${levels.map((level) => level.slug).join('/')}`
    : `/category/${levels.map((level) => level.id).join('/')}`;

/**
 * The categories of a product's breadcrumbs, without the product itself. A product with no category
 * has none, so nothing may count on there being three of them (BLD-782).
 */
export const categoryCrumbs = <T extends { level?: string }>(breadcrumbs?: T[] | null) =>
  (breadcrumbs ?? []).filter((crumb) => crumb.level !== 'product');

/** The id at the end of a product or blog address (`{slug}-{id}` or only `{id}`). */
export const productIdFromParam = (param: string) => /(\d+)$/.exec(param)?.[1];

/** the catalogue files the goods without a brand under a brand named «Без бренда» / «Brendsiz» */
export const hasBrand = <T extends { name?: string | null }>(brand?: T | null): brand is T =>
  !!brand?.name && !/^(без бренда|brendsiz)$/i.test(brand.name.trim());
