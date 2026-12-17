'use client';

import { useLocale, useTranslations } from 'next-intl';

import { useLocaleChange } from '@/components/layout/AppHeader/components/HeaderTop/components/LocaleSwitcher/LocaleSwitcher';
import { Link, usePathname } from '@/i18n/navigation';
import { LOCALE_LABELS, routing, type Locale } from '@/i18n/routing';
import { openCookieSettings } from '@/lib/consent';
import { LIFTING_ENABLED, PICKUP_ENABLED, PRO_PUBLIC } from '@/lib/features';

const linkClass =
  'hover:text-secondary inline-block py-1 text-sm leading-[200%] whitespace-nowrap transition-colors md:py-0';

/** The columns of the footer: the conditions of an order, the legal texts, the company (last). */
const COLUMNS = [
  {
    title: 'Delivery and lifting',
    links: [
      { href: '/courier-delivery', label: 'Delivery by courier' },
      { href: '/payment-methods', label: 'Payment methods' },
      ...(PICKUP_ENABLED ? [{ href: '/pickup', label: 'Pickup' }] : []),
      ...(LIFTING_ENABLED ? [{ href: '/lifting', label: 'Floor lifting' }] : []),
      { href: '/returns', label: 'Returns' },
      { href: '/returns#kafolat', label: 'Warranty' }
    ]
  },
  {
    title: 'Information',
    links: [
      { href: '/faq', label: 'FAQ' },
      { href: '/legal-entities', label: 'For legal entities' },
      ...(PRO_PUBLIC ? [{ href: '/pro', label: 'For masters' }] : []),
      { href: '/oferta', label: 'Public offer' },
      { href: '/privacy', label: 'Privacy policy' }
    ]
  },
  {
    title: 'About us',
    links: [
      { href: '/about', label: 'About company' },
      { href: '/contacts', label: 'Contacts' }
    ]
  }
];

interface LinksProps {
  /** the addresses of the page `from` in each language, made by the server */
  alternates?: Record<Locale | 'from', string>;
  /** the footer of a computer puts the language apart, on the right; by default all in one */
  part?: 'columns' | 'language';
}

export const Links = ({ alternates, part }: LinksProps) => {
  const t = useTranslations();
  const currentLocale = useLocale() as Locale;
  const pathname = usePathname();
  const { changeLocale } = useLocaleChange();

  const language = (
    <div>
      <p className='mb-2 text-base font-semibold whitespace-nowrap md:mb-3 md:text-lg'>
        {t('Language')}
      </p>
      <ul>
        {routing.locales.map((locale) => (
          <li key={locale}>
            <Link
              aria-current={locale === currentLocale ? 'true' : undefined}
              className={linkClass}
              // the footer stays on a client navigation: its addresses hold for one page only
              href={alternates?.from === pathname ? alternates[locale] : pathname}
              locale={locale}
              onClick={(event) => {
                // the same change as in the menu: the cookie, then the page in the other language
                event.preventDefault();
                changeLocale(locale);
              }}
            >
              {LOCALE_LABELS[locale].full}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );

  // the language as plain links (`<a href="/uz/...">`): the switcher of the header is a menu
  // that a crawler does not open (BLD-675)
  if (part === 'language') return language;

  return (
    // on a larger screen the three columns stand in one row (the third one fell to a second row)
    <div className='flex flex-wrap gap-x-10 gap-y-6 md:flex-nowrap md:gap-x-6'>
      {COLUMNS.map((column) => (
        <div key={column.title}>
          <p className='mb-2 text-base font-semibold whitespace-nowrap md:mb-3 md:text-lg'>
            {t(column.title)}
          </p>
          <ul>
            {column.links.map((link) => (
              <li key={link.href}>
                <Link className={linkClass} href={link.href}>
                  {t(link.label)}
                </Link>
              </li>
            ))}
            {column.title === 'Information' && (
              <li>
                <button className={linkClass} type='button' onClick={openCookieSettings}>
                  {t('cookie.settingsLink')}
                </button>
              </li>
            )}
          </ul>
        </div>
      ))}
      {part !== 'columns' && language}
    </div>
  );
};
