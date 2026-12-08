import { cached, type Language } from './catalogTree';
import {
  getBrands,
  getCategoryById,
  getItemCategoryById,
  getProducts,
  getSubCategoryById
} from '@/utils/api/requests';

/**
 * The data of the category pages, kept for a minute per language (BLD-645, F2): the metadata and
 * the page asked for the same category twice, and every visit waited for the API. A kept answer
 * older than the minute is not served: it is asked again. The language goes in as a header, so
 * nothing in here reads the request.
 */
const TTL = 60 * 1000;

const config = (language: Language) => ({ headers: { 'Accept-Language': language } });

export const getCategoryData = (id: string, language: Language) =>
  cached(
    `category:${language}:${id}`,
    () => getCategoryById({ id, config: config(language) }),
    TTL
  );

export const getSubCategoryData = (id: string, language: Language) =>
  cached(`sub:${language}:${id}`, () => getSubCategoryById({ id, config: config(language) }), TTL);

export const getItemCategoryData = (id: string, language: Language) =>
  cached(
    `item:${language}:${id}`,
    () => getItemCategoryById({ id, config: config(language) }),
    TTL
  );

export const getItemCategoryBrands = (id: string, language: Language) =>
  cached(
    `item-brands:${language}:${id}`,
    () => getBrands({ config: { ...config(language), params: { item_category_id: id } } }),
    TTL
  );

/**
 * The products of a block of links (BLD-645, F6), kept for five minutes. A failed request gives
 * `null`: the page is shown, and the block asks again in the browser.
 */
export const getBlockProducts = (filter: ProductRequest, language: Language) =>
  cached(
    `block:${language}:${JSON.stringify(filter)}`,
    () => getProducts({ data: filter, config: config(language) }),
    5 * TTL
  )
    .then((response) => response.data)
    .catch(() => null);
