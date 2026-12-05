'use client';

import { useQueryClient } from '@tanstack/react-query';
import Cookies from 'js-cookie';
import { CheckIcon, ChevronDownIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import * as React from 'react';
import { useTransition } from 'react';

import type { Locale } from '@/i18n/routing';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { usePathname, useRouter } from '@/i18n/navigation';
import { LOCALE_LABELS, routing } from '@/i18n/routing';
import { cn } from '@/lib/utils';
import { COOKIES } from '@/utils/constants';

import { LocaleFlag } from './LocaleFlag';

interface Props {
  className?: string;
}

/** The change of the language: the switcher of the header and the menu of a phone. */
export const useLocaleChange = () => {
  const currentLocale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();

  const onLocaleChange = (locale: Locale) => {
    if (locale === currentLocale) return;

    // The language is in the address (`/uz/...`): the same page is opened in the other language
    // (a slug of the other language is redirected to its own by the page). The cookie keeps the
    // choice for the next visit to `/`. `push`, not `replace`: the page in the old language stays
    // in the history, so "back" returns to it and only then to the page before it.
    Cookies.set(COOKIES.LOCALE, locale, { expires: 365, path: '/', sameSite: 'lax' });
    startTransition(() => {
      router.push(`${pathname}${window.location.search}`, { locale });
    });
    queryClient.invalidateQueries();
  };

  return { changeLocale: onLocaleChange, isPending };
};

// Navbar'dagi til tanlagich: Русский / Oʻzbekcha
export const LocaleSwitcher = ({ className }: Props) => {
  const t = useTranslations();
  const currentLocale = useLocale() as Locale;
  const { changeLocale, isPending } = useLocaleChange();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          'hover:text-primary flex items-center gap-1.5 text-sm transition-colors outline-none',
          isPending && 'pointer-events-none opacity-50',
          className
        )}
        aria-label={t('Language')}
        disabled={isPending}
      >
        <LocaleFlag locale={currentLocale} />
        <span className='font-medium'>{LOCALE_LABELS[currentLocale].short}</span>
        <ChevronDownIcon className='size-3.5' />
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        {routing.locales.map((locale) => (
          <DropdownMenuItem
            key={locale}
            className='justify-between gap-4'
            onClick={() => changeLocale(locale)}
          >
            <span className='flex items-center gap-2'>
              <LocaleFlag locale={locale} />
              {LOCALE_LABELS[locale].full}
            </span>
            {currentLocale === locale && <CheckIcon className='text-primary' />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
