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

/** the maker in a legal form with a quoted name: `ОАО «ММК-МЕТИЗ»`, `MChJ "Name"` (BLD-688) */
const MAKER = /\s*(?<![\p{L}\d])(?:ОАО|ООО|ЗАО|АО|ИП|OAJ|MChJ|AJ)\s*[«"“„][^»"”]*[»"”]/giu;
/** a standard that tells nothing about the variant: `ГОСТ 7805-70`, up to the next comma */
const STANDARD = /,?\s*(?<![\p{L}\d])(?:ГОСТ|ТУ|DIN|ISO|O['ʻ’]zDSt)\s+[^,]*/giu;

const tidy = (text: string) =>
  text
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+,/g, ',')
    .replace(/^[\s,]+|[\s,]+$/g, '');

/** a word of a size: it has a digit (`10`, `Ø110×50`) or is a unit (`А`, `мм`, `кг`) */
const SIZE_WORD = /\d|^(?:а|в|вт|квт|мм|см|м|г|кг|л|a|v|w|kw|mm|cm|m|g|kg|l)$/iu;

/** a joining word that must not end a cut name */
const JOINER = /^(?:с|и|в|на|для|из|к|по|от|with|and|for)$/iu;

/**
 * A long name shortened by what matters least, not cut in the middle (BLD-688): first the maker
 * in a legal form and the standard, then the words of the first part of the name, from its end
 * backwards: the series and the model go first, the kind of product last. The first two words
 * (the kind), the size at the end of the first part (`10 А`, `Ø110×50 мм`), the brand words in
 * `keep` and everything after the first comma (length, colour) stay as far as they can: they tell the variants
 * apart. Only when this is not enough the name is cut as before.
 */
export const shortName = (name: string, max: number, keep: string[] = []) => {
  if (name.length <= max) return name;

  const withoutMaker = tidy(name.replace(MAKER, ''));
  if (withoutMaker.length <= max) return withoutMaker;

  const plain = tidy(withoutMaker.replace(STANDARD, ''));
  if (plain.length <= max) return plain;

  const [head, ...rest] = plain.split(', ');
  const kept = new Set(keep.flatMap((word) => word.toLowerCase().split(/\s+/)));
  const words = head.split(' ');
  let sizeFrom = words.length;
  while (sizeFrom > 2 && words.length - sizeFrom < 3 && SIZE_WORD.test(words[sizeFrom - 1]))
    sizeFrom--;
  const join = () => `${words.join(' ')}${rest.map((part) => `, ${part}`).join('')}`;

  // the parts after the first comma go one by one, the last one (colour, version) stays
  while (rest.length > 1 && join().length > max) rest.splice(rest.length - 2, 1);
  // then the words of the first part, the series and the model before the kind of product
  for (let index = sizeFrom - 1; index >= 2 && join().length > max; index--) {
    if (!kept.has(words[index].toLowerCase())) words.splice(index, 1);
  }
  // a joining word that the cut left without its noun: `Розетка с заземлением и Schneider`
  for (let index = words.length - 2; index >= 2; index--) {
    const next = words[index + 1].toLowerCase();
    if (JOINER.test(words[index]) && (kept.has(next) || SIZE_WORD.test(next)))
      words.splice(index, 1);
  }
  if (rest.length && join().length > max) rest.pop();
  const shortened = join();
  return shortened.length <= max ? shortened : cutName(plain, max);
};
/**
 * The title of a product: the template with the site name when it fits, else the name with
 * "| Buildex", else the name alone; a long name is shortened by `shortName`, with no "…" while
 * that is possible. `brand` is the brand of the product: its words are the last to go.
 */
export const productTitle = (name: string, template: string, brand?: string) => {
  const site = ' | Buildex';
  const fits = [template, `${name}${site}`, name].find((title) => title.length <= TITLE_LIMIT);
  if (fits) return fits;

  // the name gets all the room first (the words are what tells the variants apart); the site name
  // is added only when what is left has room for it
  const short = shortName(name, TITLE_LIMIT, brand ? [brand] : []);
  return short.length + site.length <= TITLE_LIMIT ? `${short}${site}` : short;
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
  image,
  type = 'website'
}: {
  title: string;
  description?: string;
  image?: string | null;
  /** `article` for a blog page (BLD-675) */
  type?: 'website' | 'article';
}) => {
  const picture = image
    ? { url: image, alt: title }
    : { url: `${BASE_URL}/og.jpg`, width: 900, height: 600, alt: title };

  return {
    openGraph: { title, description, images: [picture], type },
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
