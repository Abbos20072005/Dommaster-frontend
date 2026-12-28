/**
 * The catalog (categories, sub-categories, item categories) and the brands with their slugs,
 * for turning an address into ids and the other way round (BLD-243). It is plain `fetch` with a
 * memory cache, so it works in the proxy (middleware), in the pages and in the sitemaps.
 * The slugs are written in the language of the request (`krepezh` in ru, `mahkamlagichlar` in uz).
 */

import { hasSlug } from './urls';

export type Slugged = { id: number; slug: string; name: string; updatedAt?: string };
export type TreeSub = Slugged & { items: Slugged[] };
export type TreeCategory = Slugged & { subs: TreeSub[] };

/** the languages that have their own slugs; any other locale uses the Russian ones */
const LANGUAGES = ['ru', 'uz'] as const;
export type Language = (typeof LANGUAGES)[number];

export const toLanguage = (locale?: string | null): Language => (locale === 'uz' ? 'uz' : 'ru');

const TTL = 60 * 60 * 1000;
/** the dates of the products (`Last-Modified`): a price changed in 1C must show within a minute */
const DATES_TTL = 30 * 1000;
const cache = new Map<string, { at: number; value: Promise<unknown> }>();

/** One request per hour (or per `ttl`) for each key; a failed request is not kept. */
export const cached = <T>(key: string, load: () => Promise<T>, ttl = TTL): Promise<T> => {
  // the products are kept one by one: the memory must not grow without a limit
  if (cache.size > 10000) cache.clear();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.value as Promise<T>;
  const value = load().catch((error) => {
    cache.delete(key);
    throw error;
  });
  cache.set(key, { at: Date.now(), value });
  return value;
};

export const fetchApi = async <T>(path: string, language: Language): Promise<T | undefined> => {
  try {
    const res = await fetch(`${process.env.API_URL}${path}`, {
      headers: { 'Accept-Language': language }
    });
    return res.ok ? ((await res.json()) as T) : undefined;
  } catch {
    return undefined;
  }
};

const named = (item: {
  id: number;
  slug?: string | null;
  name?: string | null;
  updated_at?: string | null;
}): Slugged | null =>
  // a level without a slug is left out of the tree: its address would be `…/null` (BLD-666)
  hasSlug(item.slug)
    ? {
        id: item.id,
        slug: item.slug,
        name: item.name ?? '',
        updatedAt: item.updated_at ?? undefined
      }
    : null;

export const getCatalogTree = (language: Language): Promise<TreeCategory[]> =>
  cached(`tree:${language}`, async () => {
    const list = await fetchApi<{ result?: Category[] }>('categories/?is_main=true', language);
    if (!list?.result) throw new Error('categories are not available');

    const details = await Promise.all(
      list.result.map((category) =>
        fetchApi<{ result?: Category }>(`categories/${category.id}`, language)
      )
    );

    const tree: TreeCategory[] = [];
    list.result.forEach((category, index) => {
      const node = named(category);
      if (!node) return;
      const subs: TreeSub[] = [];
      for (const sub of details[index]?.result?.sub_categories ?? []) {
        const subNode = named(sub);
        if (!subNode) continue;
        subs.push({
          ...subNode,
          items: (sub.product_item_categories ?? []).flatMap((item) => named(item) ?? [])
        });
      }
      tree.push({ ...node, subs });
    });
    return tree;
  });

export const getBrandList = (language: Language): Promise<Slugged[]> =>
  cached(`brands:${language}`, async () => {
    const data = await fetchApi<{ result?: Brand[] }>('brands/', language);
    if (!data?.result) throw new Error('brands are not available');
    return data.result.flatMap((brand) => named(brand) ?? []);
  });

export interface CatalogMatch {
  /** ids from the top: [category], [category, sub] or [category, sub, item] */
  ids: number[];
  /** the last change of the category of the deepest level (API updated_at) */
  updatedAt?: string;
  /** the address in the language of the request */
  path: string;
}

const pathOf = (levels: Slugged[]) => `/catalog/${levels.map((level) => level.slug).join('/')}`;

/** `/catalog/{a}/{b}/{c}`: the slugs of any of the languages lead to the same category. */
export const matchCatalogSlugs = async (
  slugs: string[],
  language: Language
): Promise<CatalogMatch | null> => {
  if (!slugs.length || slugs.length > 3) return null;

  for (const candidate of [language, ...LANGUAGES.filter((item) => item !== language)]) {
    const tree = await getCatalogTree(candidate).catch(() => []);
    const category = tree.find((node) => node.slug === slugs[0]);
    const sub = slugs[1] ? category?.subs.find((node) => node.slug === slugs[1]) : undefined;
    const item = slugs[2] ? sub?.items.find((node) => node.slug === slugs[2]) : undefined;
    const levels = [category, sub, item].slice(0, slugs.length);
    if (levels.some((level) => !level)) continue;

    const ids = (levels as Slugged[]).map((level) => level.id);
    return {
      ids,
      updatedAt: (levels.at(-1) as Slugged).updatedAt,
      path: (await catalogPathByIds(ids, language)) ?? pathOf(levels as Slugged[])
    };
  }
  return null;
};

/** The new address of a category given by the old ids (`/category/{id}/{subId}/{itemId}`). */
export const catalogPathByIds = async (
  ids: number[],
  language: Language
): Promise<string | null> => {
  const tree = await getCatalogTree(language).catch(() => []);
  const category = tree.find((node) => node.id === ids[0]);
  const sub = ids[1] ? category?.subs.find((node) => node.id === ids[1]) : undefined;
  const item = ids[2] ? sub?.items.find((node) => node.id === ids[2]) : undefined;
  const levels = [category, sub, item].slice(0, ids.length);
  return levels.length && levels.every(Boolean) ? pathOf(levels as Slugged[]) : null;
};

/**
 * Where an old `/category/{id}/{subId}/{itemId}` address leads when the exact category is gone:
 * the nearest parent that still exists, else `/catalog`. `null` only when the catalog could not
 * be loaded (then the address is left alone: a failed request must not become a 301).
 */
export const nearestCatalogPath = async (
  ids: number[],
  language: Language
): Promise<string | null> => {
  let tree: TreeCategory[];
  try {
    tree = await getCatalogTree(language);
  } catch {
    return null;
  }
  const category = tree.find((node) => node.id === ids[0]);
  if (!category) return '/catalog';
  const sub = ids[1] ? category.subs.find((node) => node.id === ids[1]) : undefined;
  if (!sub) return pathOf([category]);
  const item = ids[2] ? sub.items.find((node) => node.id === ids[2]) : undefined;
  return item ? pathOf([category, sub, item]) : pathOf([category, sub]);
};

/** Where an old `/brand/{id}` address leads: the brand, or `/brands` when it is gone (`null`: no answer). */
export const nearestBrandPath = async (id: number, language: Language): Promise<string | null> => {
  let list: Slugged[];
  try {
    list = await getBrandList(language);
  } catch {
    return null;
  }
  const brand = list.find((item) => item.id === id);
  return brand ? `/brand/${brand.slug}` : '/brands';
};

/**
 * The new address of a category known by its own id only (a banner holds nothing else):
 * a category, a sub-category or an item category — the parents are found in the tree.
 */
export const catalogPathByLeaf = async (
  model: string,
  id: number,
  language: Language
): Promise<string | null> => {
  const tree = await getCatalogTree(language).catch(() => []);

  for (const category of tree) {
    if (model === 'productcategory' && category.id === id) return pathOf([category]);
    for (const sub of category.subs) {
      if (model === 'productsubcategory' && sub.id === id) return pathOf([category, sub]);
      for (const item of sub.items) {
        if (model === 'productitemcategory' && item.id === id) {
          return pathOf([category, sub, item]);
        }
      }
    }
  }

  return null;
};

/** The name of a category known by its own id only (the `alt` of a banner, BLD-675). */
export const catalogNameByLeaf = async (
  model: string,
  id: number,
  language: Language
): Promise<string | null> => {
  const tree = await getCatalogTree(language).catch(() => []);

  for (const category of tree) {
    if (model === 'productcategory' && category.id === id) return category.name || null;
    for (const sub of category.subs) {
      if (model === 'productsubcategory' && sub.id === id) return sub.name || null;
      for (const item of sub.items) {
        if (model === 'productitemcategory' && item.id === id) return item.name || null;
      }
    }
  }

  return null;
};

export const brandNameById = async (id: number, language: Language) =>
  (await getBrandList(language).catch(() => [])).find((brand) => brand.id === id)?.name || null;

/** `/brand/{slug}`: the slug of any language leads to the brand; `slug` is the one of the language. */
export const matchBrandSlug = async (
  slug: string,
  language: Language
): Promise<{ id: number; slug: string; updatedAt?: string } | null> => {
  for (const candidate of [language, ...LANGUAGES.filter((item) => item !== language)]) {
    const found = (await getBrandList(candidate).catch(() => [])).find(
      (brand) => brand.slug === slug
    );
    if (!found) continue;
    const own = (await getBrandList(language).catch(() => [])).find(
      (brand) => brand.id === found.id
    );
    return { id: found.id, slug: own?.slug ?? found.slug, updatedAt: found.updatedAt };
  }
  return null;
};

export const brandSlugById = async (id: number, language: Language) =>
  (await getBrandList(language).catch(() => [])).find((brand) => brand.id === id)?.slug ?? null;

/** the address of a product from its id (the answer of the product detail holds the slug) */
export const productSlugById = async (id: number, language: Language) => {
  const data = await fetchApi<{ result?: Product }>(`products/${id}/`, language);
  return data?.result?.slug ?? null;
};

/** the text address of an article in a language (
ull while the API gives no slug): for hreflang */
export const newsSlugById = async (id: number, language: Language) => {
  const data = await fetchApi<{ result?: { slug?: string | null } }>(`base/news/${id}/`, language);
  return hasSlug(data?.result?.slug) ? data.result.slug : null;
};

/**
 * The article whose text address differs only by the id at its end (the articles got new ids when
 * the site was restored, BLD-779); its slug of the language, `null` when there is no such article.
 */
export const newsSlugByStem = async (segment: string, language: Language) => {
  const stem = (slug: string) => slug.replace(/-\d+$/, '');
  for (const candidate of [language, ...LANGUAGES.filter((item) => item !== language)]) {
    const data = await fetchApi<{ result?: { content?: { id: number; slug?: string }[] } }>(
      'base/news/?page_size=1000',
      candidate
    );
    const found = data?.result?.content?.find(
      (article) => article.slug && stem(article.slug) === stem(segment)
    );
    if (found) return newsSlugById(found.id, language);
  }
  return null;
};

/**
 * Where a product that is gone leads (BLD-645): the item category the backend names in
 * `seo/resolve` (`status: "gone"`), found in the tree. `null`: the product has no such place, or
 * the answer did not come: the address stays a 404.
 */
export const goneProductPath = async (id: number, language: Language): Promise<string | null> => {
  const data = await fetchApi<{
    result?: { status?: string; redirect?: { type?: string; id?: number } | null };
  }>(`seo/resolve/?type=product&slug=${id}`, language);
  const { status, redirect } = data?.result ?? {};
  if (status !== 'gone' || redirect?.type !== 'item_category' || !redirect.id) return null;
  return catalogPathByLeaf('productitemcategory', redirect.id, language);
};

export interface ResolvedAddress {
  status: 'current' | 'moved' | 'gone' | 'not_found';
  id: number | null;
  slug: string | null;
  redirect?: { type?: string; id?: number } | null;
}

/** `moved` changes only when the admin changes a slug, so the answer is kept for five minutes */
const RESOLVE_TTL = 5 * 60 * 1000;

/** `seo/resolve`: what any form of an address is now (`null`: no answer). */
export const resolveAddress = (
  type: 'product' | 'news' | 'brand' | 'category' | 'sub_category' | 'item_category',
  slug: string,
  language: Language
): Promise<ResolvedAddress | null> =>
  cached(
    `resolve:${type}:${language}:${slug}`,
    async () => {
      const data = await fetchApi<{ result?: ResolvedAddress }>(
        `seo/resolve/?type=${type}&slug=${encodeURIComponent(slug)}`,
        language
      );
      if (!data?.result?.status) throw new Error('the address is not resolved');
      return data.result;
    },
    RESOLVE_TTL
  ).catch(() => null);

/** the number of pages of a brand's list, as the page counts them (`null`: no answer) */
export const brandLastPage = (id: number, language: Language): Promise<number | null> =>
  cached(
    `brand-pages:${language}:${id}`,
    async () => {
      const res = await fetch(`${process.env.API_URL}product/filter/`, {
        method: 'POST',
        headers: { 'Accept-Language': language, 'Content-Type': 'application/json' },
        body: JSON.stringify({ brand: id, page: 1, page_size: 20 })
      });
      const data = res.ok
        ? ((await res.json()) as { result?: { totalElements?: number } })
        : undefined;
      if (data?.result?.totalElements === undefined) throw new Error('products are not available');
      return Math.max(1, Math.ceil(data.result.totalElements / 20));
    },
    DATES_TTL
  ).catch(() => null);

/** the last change of a product (API `updated_at`), for the `Last-Modified` header of its page */
export const productUpdatedAt = (id: number, language: Language) =>
  cached(
    `product:${language}:${id}`,
    async () => {
      const data = await fetchApi<{ result?: { updated_at?: string } }>(
        `products/${id}/`,
        language
      );
      return data?.result?.updated_at ?? null;
    },
    DATES_TTL
  ).catch(() => null);

/**
 * The `updated_at` of the products of a list page (the same request the page makes), for the
 * `Last-Modified` of a category or a brand. `null` when the list did not answer: then no date is
 * given and the page is sent in full.
 */
export const productListUpdatedAt = (
  body: Record<string, unknown>,
  language: Language
): Promise<string[] | null> =>
  cached(
    `list:${language}:${JSON.stringify(body)}`,
    async () => {
      const res = await fetch(`${process.env.API_URL}product/filter/`, {
        method: 'POST',
        headers: { 'Accept-Language': language, 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error('products are not available');
      const data = (await res.json()) as { result?: { content?: { updated_at?: string }[] } };
      return (data.result?.content ?? []).flatMap((item) => item.updated_at ?? []);
    },
    DATES_TTL
  ).catch(() => null);
