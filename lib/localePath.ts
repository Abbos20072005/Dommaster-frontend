import { routing } from '@/i18n/routing';

/**
 * The language of an address and the address without it: both languages have a prefix, `/ru/...`
 * and `/uz/...` (`localePrefix: 'always'`). An address with neither (an old one, before the
 * proxy leads it to `/ru`) is Russian. Plain strings, so it works in the proxy (middleware), the
 * sitemaps and the pages.
 */
export const splitLocale = (pathname: string): { locale: 'ru' | 'uz'; path: string } => {
  const match = /^\/(ru|uz)(?=\/|$)/.exec(pathname);
  if (!match) return { locale: routing.defaultLocale, path: pathname || '/' };
  return { locale: match[1] as 'ru' | 'uz', path: pathname.slice(match[0].length) || '/' };
};

/** `/catalog` + uz → `/uz/catalog`; `/` + ru → `/ru`; any other language is Russian. */
export const withLocale = (path: string, locale: string): string => {
  const prefix = locale === 'uz' ? '/uz' : '/ru';
  return path === '/' ? prefix : `${prefix}${path}`;
};
