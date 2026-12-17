'use client';

import Cookies from 'js-cookie';
import { XIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import React from 'react';

import type { AppOs } from '@/lib/appStores';

import { trackEvent } from '@/lib/analytics';
import { APP_BANNER_CLOSED_COOKIE, appLink, openIosApp } from '@/lib/appStores';

/** «Download the app» on top of a phone's screen (BLD-727). The server decides whether it is shown,
 * so the page does not jump; `data-app-banner` moves the sticky headers below it (globals.css). */
export const AppBanner = ({ os }: { os: AppOs }) => {
  const t = useTranslations();
  const [closed, setClosed] = React.useState(false);
  const pathname = usePathname();

  if (closed) return null;

  const close = () => {
    Cookies.set(APP_BANNER_CLOSED_COOKIE, '1', { expires: 7 });
    trackEvent('app_banner_close');
    setClosed(true);
  };

  return (
    <div
      className='bg-background sticky top-0 z-50 flex h-16 shrink-0 items-center gap-3 border-b px-3 md:hidden'
      data-app-banner
    >
      <button aria-label={t('Close')} className='text-muted-foreground -m-1 p-1' onClick={close}>
        <XIcon className='size-4' />
      </button>
      <Image
        alt=''
        className='size-10 rounded-xl'
        height={40}
        src='/apple-touch-icon.png'
        width={40}
      />
      <div className='min-w-0 flex-1'>
        <div className='truncate text-sm font-semibold'>Buildex Go</div>
        <div className='text-muted-foreground truncate text-xs'>{t('App banner text')}</div>
      </div>
      <a
        className='shrink-0 rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white'
        href={appLink(os, pathname)}
        onClick={(e) => {
          trackEvent('app_banner_click', { os, placement: 'top_banner' });
          if (os === 'ios') {
            e.preventDefault();
            openIosApp(pathname);
          }
        }}
      >
        {t('App banner button')}
      </a>
    </div>
  );
};
