import { BASE_URL, CONTACT_PHONE, SOCIAL_LINKS } from '@/utils/constants';

import { cutAtWord, htmlToText } from './seo';
import { withLocale } from './localePath';
import { hasBrand, newsHref, productHref } from './urls';

/** the company (the same values as on /contacts) */
const COMPANY = {
  name: 'Buildex',
  taxId: '308542198',
  logo: `${BASE_URL}/android-chrome-512x512.png`,
  email: 'buildexuz@gmail.com'
};

// the seller and the operator of the personal data is «ENERGOSNAB» MChJ (Buildex is the brand).
// The street of the shop is not here: it comes from `base/stores/` (BLD-693), the one source of it.
const TEXTS = {
  uz: {
    legalName: '«ENERGOSNAB» MChJ',
    city: 'Toshkent',
    // tells the shop from the BuildEX Training Centre, a school of building trades (BLD-697)
    disambiguating:
      "Toshkentdagi qurilish materiallari do'koni va internet-do'koni. Qurilish kasblari o'quv markazlari bilan bog'liq emas."
  },
  ru: {
    legalName: 'ООО «ENERGOSNAB»',
    city: 'Ташкент',
    disambiguating:
      'Магазин и интернет-магазин строительных материалов в Ташкенте. Не связан с учебными центрами строительных профессий.'
  }
};

const companyTexts = (locale: string) => (locale === 'ru' ? TEXTS.ru : TEXTS.uz);

const postalAddress = (street: string | null | undefined, locale: string) => ({
  '@type': 'PostalAddress',
  ...(street ? { streetAddress: street } : {}),
  addressLocality: companyTexts(locale).city,
  addressCountry: 'UZ'
});

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const everyDay = (opens: string, closes: string) => ({
  '@type': 'OpeningHoursSpecification',
  dayOfWeek: WEEKDAYS,
  opens,
  closes
});

/** the open days of a shop with their hours, as the schedule of the shop says */
const storeHours = (store: Store) =>
  (store.schedule ?? [])
    .filter((day) => day.is_open && day.open_time && day.close_time)
    .map((day) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: WEEKDAYS[day.day],
      opens: day.open_time,
      closes: day.close_time
    }));

/** the first shop with an address: the one the home page names as the address of the company */
const mainStore = (stores: Store[]) => stores.find((store) => store.address?.trim());

const sameAs = Object.values(SOCIAL_LINKS).filter(Boolean);

const phone = CONTACT_PHONE.replace(/\s/g, '');

/**
 * Organization + the store + the site search (the home page). The address, the coordinates and the
 * hours of the store are those of the first shop of `base/stores/` (the same as on `/stores`,
 * BLD-693); without shops the markup has only the city.
 */
export const siteJsonLd = (locale: string, stores: Store[] = []) => {
  const main = mainStore(stores);
  // the address of the page's language (`/ru`, `/uz`); the `@id`s are only names and stay the same
  const home = `${BASE_URL}${withLocale('/', locale)}`;

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${BASE_URL}/#organization`,
      name: COMPANY.name,
      legalName: companyTexts(locale).legalName,
      disambiguatingDescription: companyTexts(locale).disambiguating,
      taxID: COMPANY.taxId,
      url: home,
      logo: COMPANY.logo,
      telephone: phone,
      email: COMPANY.email,
      address: postalAddress(main?.address, locale),
      // the hours of the phone and the chat, not of the shops
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        telephone: phone,
        email: COMPANY.email,
        hoursAvailable: everyDay('07:00', '22:00')
      },
      ...(sameAs.length ? { sameAs } : {})
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Store',
      '@id': `${BASE_URL}/#store`,
      name: COMPANY.name,
      url: home,
      image: COMPANY.logo,
      telephone: phone,
      address: postalAddress(main?.address, locale),
      ...(main
        ? { geo: { '@type': 'GeoCoordinates', latitude: main.latitude, longitude: main.longitude } }
        : {}),
      // the hours of the shop, as in its schedule on /stores (BLD-427)
      ...(main && storeHours(main).length ? { openingHoursSpecification: storeHours(main) } : {}),
      parentOrganization: { '@id': `${BASE_URL}/#organization` }
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#website`,
      url: home,
      name: COMPANY.name,
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: `${BASE_URL}${withLocale('/search', locale)}?q={search_term_string}`
        },
        'query-input': 'required name=search_term_string'
      }
    }
  ];
};

/** schema.org Store for each shop of the "Stores" page (BLD-316): address, phone, place, hours. */
export const storesJsonLd = (stores: Store[], locale: string) =>
  stores.map((store) => ({
    '@context': 'https://schema.org',
    '@type': 'Store',
    '@id': `${BASE_URL}/stores#store-${store.id}`,
    name: `${COMPANY.name} — ${store.name}`,
    url: `${BASE_URL}${withLocale('/stores', locale)}`,
    ...(store.photo ? { image: store.photo } : {}),
    // the phone and the email of this shop, not the ones of the company (BLD-693)
    ...(store.phone ? { telephone: store.phone.replace(/\s/g, '') } : {}),
    ...(store.email?.trim() ? { email: store.email.trim() } : {}),
    address: postalAddress(store.address, locale),
    geo: { '@type': 'GeoCoordinates', latitude: store.latitude, longitude: store.longitude },
    openingHoursSpecification: storeHours(store),
    parentOrganization: { '@id': `${BASE_URL}/#organization` }
  }));

/**
 * Only the items with a name and a link: an empty item makes the markup invalid. The paths come
 * without the language (`/catalog`); the address of the page's language is made here.
 */
export const breadcrumbJsonLd = (
  items: { name?: string | null; path?: string }[],
  locale: string
) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items
    .filter((item) => item.name?.trim())
    .map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      ...(item.path ? { item: `${BASE_URL}${withLocale(item.path, locale)}` } : {})
    }))
});

/**
 * ItemList of the products of a category, brand or filter page (BLD-687): their position and the
 * address of each product (the canonical one, of the page's language). No price or rating, only
 * the list. `offset` is the number of products on the pages before this one (`?page=N`), so the
 * positions go on from page to page. Nothing when there are no products.
 */
export const itemListJsonLd = (
  products: Pick<Product, 'id' | 'slug'>[],
  locale: string,
  offset = 0
) => {
  if (!products.length) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: products.map((product, index) => ({
      '@type': 'ListItem',
      position: offset + index + 1,
      url: `${BASE_URL}${withLocale(productHref(product), locale)}`
    }))
  };
};

/**
 * FAQPage: every active question of the FAQ with its answer (limited HTML is allowed in `text`).
 * Nothing when there are no questions: an empty `mainEntity` makes the markup invalid.
 */
export const faqJsonLd = (topics: FaqTopic[], answerHtml: (html: string) => string) => {
  const questions = topics.flatMap((topic) => topic.questions);

  if (!questions.length) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: answerHtml(item.answer) }
    }))
  };
};

/**
 * Article of a blog page. The author is the person the admin panel names (BLD-693); an article
 * without one is by the company, not by an invented name.
 */
export const articleJsonLd = (
  news: {
    id: number;
    slug?: string;
    author?: { name: string; position: string } | null;
    title: string;
    description: string;
    created_at: string;
    updated_at?: string;
    image?: string | null;
  },
  locale: string
) => {
  const url = `${BASE_URL}${withLocale(newsHref(news), locale)}`;
  const company = { '@type': 'Organization', name: COMPANY.name, url: BASE_URL };
  // the API gives the time of Tashkent without a zone
  const date = (value: string) => `${value.slice(0, 19)}+05:00`;

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: cutAtWord(news.title, 110),
    description: htmlToText(news.description),
    url,
    mainEntityOfPage: url,
    inLanguage: locale,
    image: [news.image || COMPANY.logo],
    datePublished: date(news.created_at),
    dateModified: date(news.updated_at ?? news.created_at),
    author: news.author?.name?.trim()
      ? {
          '@type': 'Person',
          name: news.author.name.trim(),
          ...(news.author.position?.trim() ? { jobTitle: news.author.position.trim() } : {})
        }
      : company,
    publisher: { ...company, logo: { '@type': 'ImageObject', url: COMPANY.logo } }
  };
};

/** the UN/CEFACT codes of the units that are not a piece (the API also sends `pkg` and `set`) */
const UNIT_CODES: Record<string, string> = {
  g: 'GRM',
  kg: 'KGM',
  l: 'LTR',
  m: 'MTR',
  sm: 'CMT',
  pkg: 'XPK',
  set: 'SET'
};

/**
 * The return policy of the shop, one for every product (BLD-685). Only what /returns says (the
 * public offer, section 8): a product of good quality is exchanged within 10 days of the purchase.
 * The return method and the fees are not in it as one value (they depend on the reason), so they
 * are left out, not guessed. Keep the days in step with `content/trust/returns.ts`.
 */
const RETURN_DAYS = 10;

const returnPolicy = (locale: string) => ({
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'UZ',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: RETURN_DAYS,
  merchantReturnLink: `${BASE_URL}${withLocale('/returns', locale)}`
});

/**
 * Product + Offer: the price in UZS and the availability are those of the page. The rating is
 * added only when there are real reviews. There is no `shippingDetails`: the delivery is paid by the
 * address (Yandex courier) and Google needs a fixed rate for it, which we do not have (BLD-685).
 */
export const productJsonLd = (product: Product, locale: string) => {
  const url = `${BASE_URL}${withLocale(productHref(product), locale)}`;
  const price = product.discount_price ?? product.price;
  const images = (product.images ?? []).map((image) => image.image).filter(Boolean);
  const unitCode = UNIT_CODES[product.unit];
  const properties = (product.characteristics ?? [])
    .filter((item) => item.name?.trim() && item.value?.trim())
    .map((item) => ({
      '@type': 'PropertyValue',
      name: item.name.trim(),
      value: item.value.trim(),
      ...(item.unit?.trim() ? { unitText: item.unit.trim() } : {})
    }));

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: String(product.id),
    url,
    ...(images.length ? { image: images } : {}),
    ...(product.description ? { description: htmlToText(product.description, 300) } : {}),
    ...(hasBrand(product.brand) ? { brand: { '@type': 'Brand', name: product.brand.name } } : {}),
    // the characteristics of the page (the "Characteristics" section), with the unit only when the
    // API gives one (BLD-697)
    ...(properties.length ? { additionalProperty: properties } : {}),
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'UZS',
      price,
      availability:
        product.quantity > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      hasMerchantReturnPolicy: returnPolicy(locale),
      // the price is for a kilogram, a metre... and not for a piece
      ...(unitCode
        ? {
            priceSpecification: {
              '@type': 'UnitPriceSpecification',
              price,
              priceCurrency: 'UZS',
              referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitCode }
            }
          }
        : {})
    },
    ...(product.rating && product.comments_quantity > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.comments_quantity
          }
        }
      : {})
  };
};
