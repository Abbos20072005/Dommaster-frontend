import { BASE_URL } from '@/utils/constants';

/** over these lengths the search engines cut the text (BLD-645) */
export const TITLE_LIMIT = 60;
export const DESCRIPTION_LIMIT = 155;

/** The text cut at a whole word, with "…", so that it is no longer than `max`. */
export const cutAtWord = (text: string, max: number) =>
  text.length <= max
    ? text
    : `${text
        .slice(0, max)
        .replace(/\s+\S*$/, '')
        .slice(0, max - 1)
        .replace(/[\s,.;:—–(-]+$/, '')}…`;

/**
 * A long name is cut in the middle: its end (the colour after the last comma, else the last two
 * words) tells the variants of a product apart, and a plain cut gave them the same title.
 */
export const cutName = (name: string, max: number) => {
  if (name.length <= max) return name;
  const comma = name.lastIndexOf(', ');
  const end =
    comma > 0 && name.length - comma <= 26
      ? name.slice(comma)
      : ` ${name.split(' ').slice(-2).join(' ')}`;
  if (end.length > max / 2) return cutAtWord(name, max);
  return `${cutAtWord(name.slice(0, name.length - end.length), max - end.length)}${end}`;
};

/** The first of the titles that fits; when none does, the last one cut by `cut`. */
export const fitTitle = (titles: string[], max = TITLE_LIMIT, cut = cutAtWord) =>
  titles.find((title) => title.length <= max) ?? cut(titles[titles.length - 1], max);

/** Meta description uchun HTML'dan oddiy matn: teglarsiz, bo'shliqlari yig'ilgan, `max` belgigacha */
export const htmlToText = (html: string | null | undefined, max = DESCRIPTION_LIMIT) => {
  const text = (html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return cutAtWord(text, max);
};

/**
 * The share cards (Open Graph, Twitter) of a page: its own title and description, not the ones of
 * the home page (BLD-424). A page that sets `openGraph` replaces the one of the layout, so the
 * picture is repeated here: the one given, or the picture of the site.
 */
export const shareCards = ({
  title,
  description,
  image
}: {
  title: string;
  description?: string;
  image?: string | null;
}) => {
  const picture = image
    ? { url: image, alt: title }
    : { url: `${BASE_URL}/og.jpg`, width: 900, height: 600, alt: title };

  return {
    openGraph: { title, description, images: [picture], type: 'website' as const },
    twitter: {
      card: 'summary_large_image' as const,
      title,
      description,
      images: [picture]
    }
  };
};

/**
 * The title and the description written for the page in the admin panel (`meta_title`,
 * `meta_description`). Empty ones are `null`: then the page keeps its own template. The title
 * is used as it is (it already holds the site name).
 */
export const metaOverride = (source: object | null | undefined) => {
  const { meta_title: title, meta_description: description } = (source ?? {}) as {
    meta_title?: string | null;
    meta_description?: string | null;
  };

  return {
    ...(title?.trim() ? { title: { absolute: title.trim() } } : {}),
    ...(description?.trim() ? { description: description.trim() } : {})
  };
};
