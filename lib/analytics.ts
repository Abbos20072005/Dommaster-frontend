/**
 * Analytics events for Google Tag Manager (GA4 and Yandex Metrika are connected inside GTM).
 * The names are the GA4 e-commerce ones; the mobile apps use the same names (BLD-134).
 */

import { getClientLocale } from '@/utils/api/getClientLocale';
import { categoryCrumbs } from '@/lib/urls';
import { DELIVERY_TYPE } from '@/utils/constants';

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    clarity?: (...args: unknown[]) => void;
  }
}

export const CURRENCY = 'UZS';

export interface AnalyticsItem {
  item_id: string;
  item_name: string;
  price: number;
  quantity?: number;
  item_brand?: string;
  item_category?: string;
}

/** The product as an e-commerce item: `item_id` is the product code (the id when there is none). */
export const toAnalyticsItem = (product: Product, quantity = 1): AnalyticsItem => ({
  item_id: String(product.id),
  item_name: product.name,
  price: product.discount_price ?? product.price,
  quantity,
  item_brand: product.brand?.name,
  item_category: categoryCrumbs(product.breadcrumbs)[0]?.name
});

/** one push must be shorter than this many characters (BLD-628) */
const PUSH_LIMIT = 8192;

/** A long list: the optional fields of the items go first, then the last items; `value` stays whole. */
const fitPush = (push: Record<string, unknown>) => {
  const ecommerce = push.ecommerce as { items?: AnalyticsItem[] } | undefined;
  if (!ecommerce?.items || JSON.stringify(push).length < PUSH_LIMIT) return push;
  let items: AnalyticsItem[] = ecommerce.items.map((item) => ({
    ...item,
    item_brand: undefined,
    item_category: undefined
  }));
  const shorter = () => ({ ...push, ecommerce: { ...ecommerce, items } });
  while (items.length > 1 && JSON.stringify(shorter()).length >= PUSH_LIMIT) {
    items = items.slice(0, -1);
  }
  return shorter();
};

export const trackEvent = (event: string, params: Record<string, unknown> = {}) => {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  // the previous e-commerce object must not leak into this event
  if ('ecommerce' in params) window.dataLayer.push({ ecommerce: null });
  window.dataLayer.push(fitPush({ event, ...params }));
};

export const trackViewItem = (product: Product) =>
  trackEvent('view_item', {
    ecommerce: {
      currency: CURRENCY,
      value: product.discount_price ?? product.price,
      items: [toAnalyticsItem(product)]
    }
  });

export const trackViewItemList = (listName: string, products: Product[]) =>
  trackEvent('view_item_list', {
    ecommerce: {
      item_list_name: listName,
      items: products.map((product, index) => ({ ...toAnalyticsItem(product), index }))
    }
  });

/** The Russian config of a request: the names of the goods in the events are Russian on /uz too (BLD-566). */
const RUSSIAN = { headers: { 'Accept-Language': 'ru' } };

/** the Russian names already asked for, by product id (the same product is not asked twice) */
const russianNames = new Map<string, string>();

/**
 * PM Expert compares the goods of a purchase with its catalog by the Russian NAME (it does not read
 * `item_id`). On the Russian site the names are Russian already; on /uz they are asked in Russian
 * (`load` gets the ids not known yet). When the request fails the Uzbek name goes: the event
 * must not be lost.
 */
const withRussianNames = async (
  items: AnalyticsItem[],
  load: (missingIds: number[]) => Promise<{ id: number; name: string }[]>
): Promise<AnalyticsItem[]> => {
  if (getClientLocale() === 'ru') return items;
  try {
    const missing = items
      .filter((item) => !russianNames.has(item.item_id))
      .map((item) => +item.item_id);
    if (missing.length) {
      for (const product of await load(missing)) {
        if (product?.name) russianNames.set(String(product.id), product.name);
      }
    }
  } catch {
    // the names stay as they are
  }
  return items.map((item) => ({
    ...item,
    item_name: russianNames.get(item.item_id) ?? item.item_name
  }));
};

const sumOf = (items: AnalyticsItem[]) =>
  items.reduce((sum, item) => sum + item.price * (item.quantity ?? 1), 0);

const IMAGE_SEARCH_ITEMS_KEY = 'image_search_items';

/**
 * A card of the search by a photo was opened (BLD-587): the product is remembered for this visit,
 * so its `add_to_cart` carries `source: 'image_search'`.
 */
export const markImageSearchItem = (id: number | string) => {
  try {
    const ids: string[] = JSON.parse(sessionStorage.getItem(IMAGE_SEARCH_ITEMS_KEY) ?? '[]');
    if (!ids.includes(String(id))) {
      sessionStorage.setItem(
        IMAGE_SEARCH_ITEMS_KEY,
        JSON.stringify([...ids, String(id)].slice(-50))
      );
    }
  } catch {
    // no storage: the source is not told
  }
};

const cameFromImageSearch = (items: AnalyticsItem[]) => {
  try {
    const ids: string[] = JSON.parse(sessionStorage.getItem(IMAGE_SEARCH_ITEMS_KEY) ?? '[]');
    return items.some((item) => ids.includes(item.item_id));
  } catch {
    return false;
  }
};

/** The e-commerce object of products added or removed: their Russian names and the sum of them. */
const productsEcommerce = async (entries: { product: Product; quantity?: number }[]) => {
  const items = await withRussianNames(
    entries.map(({ product, quantity }) => toAnalyticsItem(product, quantity ?? 1)),
    async (ids) => {
      const { getProductById } = await import('@/utils/api/requests');
      const answers = await Promise.all(ids.map((id) => getProductById({ id, config: RUSSIAN })));
      return answers.map((answer) => answer.data.result);
    }
  );
  return { currency: CURRENCY, value: sumOf(items), items };
};

/** `add_to_cart`: once per adding, with the quantity added; several products in one event. */
export const trackAddedToCart = async (entries: { product: Product; quantity?: number }[]) => {
  const added = entries.filter((entry) => (entry.quantity ?? 1) > 0);
  if (!added.length) return;
  const ecommerce = await productsEcommerce(added);
  trackEvent('add_to_cart', {
    ecommerce,
    ...(cameFromImageSearch(ecommerce.items) ? { source: 'image_search' } : {})
  });
};

export const trackAddToCart = (product: Product, quantity = 1) =>
  trackAddedToCart([{ product, quantity }]);

/** `remove_from_cart`: only what was taken out, not what is left of the same product. */
export const trackRemovedFromCart = async (entries: { product: Product; quantity: number }[]) => {
  const removed = entries.filter((entry) => entry.quantity > 0);
  if (!removed.length) return;
  trackEvent('remove_from_cart', { ecommerce: await productsEcommerce(removed) });
};

export const trackAddedToWishlist = async (product: Product) =>
  trackEvent('add_to_wishlist', { ecommerce: await productsEcommerce([{ product }]) });

/** `select_item`: a card of a list was opened; the list is named by its page, as in `view_item_list`. */
export const trackSelectItem = (listName: string, product: Product, index: number) =>
  trackEvent('select_item', {
    ecommerce: { item_list_name: listName, items: [{ ...toAnalyticsItem(product), index }] }
  });

export const trackSearch = (term: string) => trackEvent('search', { search_term: term });

/** The e-commerce object of the cart or a checkout step: `value` is the sum of the goods, without delivery. */
const cartEcommerce = async (cartItems: CartItem[]) => {
  const items = await withRussianNames(
    cartItems.map((item) => toAnalyticsItem(item.product, item.quantity)),
    async () => {
      const { getCartList } = await import('@/utils/api/requests');
      const answer = await getCartList({ config: RUSSIAN });
      return answer.data.result.cart_items.map((item) => item.product);
    }
  );
  return { currency: CURRENCY, value: sumOf(items), items };
};

/** the choices already told since the checkout was opened: one is sent again only when it changes */
const sentChoices = new Map<string, string>();

export const trackViewCart = async (cartItems: CartItem[]) =>
  trackEvent('view_cart', { ecommerce: await cartEcommerce(cartItems) });

export const trackBeginCheckout = async (cartItems: CartItem[]) => {
  sentChoices.clear();
  trackEvent('begin_checkout', { ecommerce: await cartEcommerce(cartItems) });
};

const trackCheckoutChoice = async (
  event: string,
  param: string,
  value: string,
  cartItems: CartItem[]
) => {
  if (!cartItems.length || sentChoices.get(event) === value) return;
  sentChoices.set(event, value);
  trackEvent(event, { ecommerce: { ...(await cartEcommerce(cartItems)), [param]: value } });
};

/**
 * `add_shipping_info` and `add_payment_info`: at the click on a method and, for a preselected one
 * that was never clicked, when the order is confirmed (BLD-629).
 */
export const trackShippingInfo = (deliveryType: DeliveryType, cartItems: CartItem[]) =>
  trackCheckoutChoice(
    'add_shipping_info',
    'shipping_tier',
    deliveryType === DELIVERY_TYPE.Delivery ? 'courier' : 'pickup',
    cartItems
  );

/** the only way to pay is by card, through Atmos */
export const trackPaymentInfo = (cartItems: CartItem[]) =>
  trackCheckoutChoice('add_payment_info', 'payment_type', 'card', cartItems);

/**
 * The buyer's phone goes into `purchase` only (BLD-571: PM Expert joins a purchase with a call-back
 * request by the phone). It is off until `NEXT_PUBLIC_PURCHASE_PHONE=1` is set: that is the switch
 * to turn the sending on and off without a code change (the legal decision, BLD-568).
 */
const SEND_PURCHASE_PHONE = process.env.NEXT_PUBLIC_PURCHASE_PHONE === '1';

/** `+998901234567` (E.164, no spaces) from any way a Uzbek number is written; `null` when it is not one. */
export const toE164 = (phone?: string | null) => {
  const digits = (phone ?? '').replace(/\D/g, '');
  if (digits.length === 9) return `+998${digits}`;
  return /^998\d{9}$/.test(digits) ? `+${digits}` : null;
};

/** `purchase` of an order whose items already have their (Russian) names. */
const trackPurchase = async (order: Order) => {
  let phone: string | null = null;
  if (SEND_PURCHASE_PHONE) {
    phone = toE164(order.customer?.phone_number);
    if (!phone) {
      // the order did not carry the phone (BLD-571, test of 27.11): the buyer's own profile has it
      try {
        const { getMe } = await import('@/utils/api/requests');
        phone = toE164((await getMe()).data.result.phone_number);
      } catch {
        // the purchase goes without the phone
      }
    }
  }
  const items = order.order_items.map((item) => toAnalyticsItem(item.product, item.quantity));
  // the phone is inside this very object: PM Expert reads `user_data` of the `purchase` push itself
  trackEvent('purchase', {
    ecommerce: {
      transaction_id: String(order.id),
      currency: CURRENCY,
      // the goods only: `total_price` of the order has the delivery in it
      value: sumOf(items),
      shipping: Number(order.delivery_price ?? 0),
      coupon: order.promocode?.code,
      new_customer: order.new_customer,
      items
    },
    ...(phone ? { user_data: { phone_number: phone } } : {})
  });
  // GTM keeps what a push sets for the pushes after it: the phone must not stay for the next events
  if (phone) window.dataLayer?.push({ user_data: null });
};

/**
 * `purchase`: once per order, when the order is placed and paid (the Atmos hold went through) or
 * needs no payment. The order is read again in Russian (the items and the total are the ones of
 * the order); it is remembered in this browser, so a second call for the same order (a reload,
 * a second try to pay) sends nothing.
 */
export const trackPurchaseOnce = async (orderId: number | string) => {
  const key = `purchase_tracked_${orderId}`;
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, '1');
  } catch {
    // no storage: the event may repeat, which is better than losing the purchase
  }
  try {
    const { getOrderById } = await import('@/utils/api/requests');
    await trackPurchase((await getOrderById({ id: orderId, config: RUSSIAN })).data.result);
  } catch {
    // not read: it is tried again at the next call
    try {
      localStorage.removeItem(key);
    } catch {
      // nothing to do
    }
  }
};
