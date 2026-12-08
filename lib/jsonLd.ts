import { BASE_URL, CONTACT_PHONE, SOCIAL_LINKS } from '@/utils/constants';

import { cutAtWord, htmlToText } from './seo';
import { withLocale } from './localePath';
import { productHref } from './urls';

/** the legal name and the address of the company (they must be the same everywhere) */
const COMPANY = {
  name: 'Buildex',
  // the seller and the operator of the personal data: «ENERGOSNAB» MChJ (Buildex is the brand)
  legalName: '«ENERGOSNAB» MChJ',
  taxId: '308542198',
  logo: `${BASE_URL}/android-chrome-512x512.png`,
  street: "Arnasoy ko'chasi, 10A",
  city: 'Toshkent',
  district: 'Chilonzor tumani'
};

const sameAs = Object.values(SOCIAL_LINKS).filter(Boolean);

const phone = CONTACT_PHONE.replace(/\s/g, '');

/** Organization + the store + the site search (the home page). */
export const siteJsonLd = (locale: string) => {
  // the address of the page's language (`/ru`, `/uz`); the `@id`s are only names and stay the same
  const home = `${BASE_URL}${withLocale('/', locale)}`;

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${BASE_URL}/#organization`,
      name: COMPANY.name,
      legalName: COMPANY.legalName,
      taxID: COMPANY.taxId,
      url: home,
      logo: COMPANY.logo,
      telephone: phone,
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
      address: {
        '@type': 'PostalAddress',
        streetAddress: COMPANY.street,
        addressLocality: COMPANY.city,
        addressCountry: 'UZ'
      },
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '07:00',
        closes: '22:00'
      },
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

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** schema.org Store for each shop of the "Stores" page (BLD-316): address, phone, place, hours. */
export const storesJsonLd = (stores: Store[], locale: string) =>
  stores.map((store) => ({
    '@context': 'https://schema.org',
    '@type': 'Store',
    '@id': `${BASE_URL}/stores#store-${store.id}`,
    name: `${COMPANY.name} — ${store.name}`,
    url: `${BASE_URL}${withLocale('/stores', locale)}`,
    ...(store.photo ? { image: store.photo } : {}),
    ...(store.phone ? { telephone: phone } : {}),
    address: {
      '@type': 'PostalAddress',
      ...(store.address ? { streetAddress: store.address } : {}),
      addressLocality: COMPANY.city,
      addressCountry: 'UZ'
    },
    geo: { '@type': 'GeoCoordinates', latitude: store.latitude, longitude: store.longitude },
    openingHoursSpecification: (store.schedule ?? [])
      .filter((day) => day.is_open && day.open_time && day.close_time)
      .map((day) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: WEEKDAYS[day.day],
        opens: day.open_time,
        closes: day.close_time
      })),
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

/** Article of a blog page. The company is the author: the articles are not signed. */
export const articleJsonLd = (
  news: {
    id: number;
    title: string;
    description: string;
    created_at: string;
    updated_at?: string;
    image?: string | null;
  },
  locale: string
) => {
  const url = `${BASE_URL}${withLocale(`/blogs/${news.id}`, locale)}`;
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
    author: company,
    publisher: { ...company, logo: { '@type': 'ImageObject', url: COMPANY.logo } }
  };
};

/**
 * Product + Offer: the price in UZS and the availability are those of the page. The rating is
 * added only when there are real reviews.
 */
export const productJsonLd = (product: Product, locale: string) => {
  const url = `${BASE_URL}${withLocale(productHref(product), locale)}`;
  const price = product.discount_price ?? product.price;
  const images = (product.images ?? []).map((image) => image.image).filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: String(product.id),
    url,
    ...(images.length ? { image: images } : {}),
    ...(product.description ? { description: htmlToText(product.description, 300) } : {}),
    ...(product.brand?.name ? { brand: { '@type': 'Brand', name: product.brand.name } } : {}),
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'UZS',
      price,
      availability:
        product.quantity > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition'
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
