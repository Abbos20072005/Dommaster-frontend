'use client';

import Image from 'next/image';
import { usePathname } from 'next/navigation';
import React from 'react';

import { trackEvent } from '@/lib/analytics';
import { appLink } from '@/lib/appStores';

const STORES = [
  { os: 'android', name: 'Google Play', badge: '/footer/badge-google-play.png' },
  { os: 'ios', name: 'App Store', badge: '/footer/badge-app-store.png' }
] as const;

/** The store buttons of a phone's footer (BLD-727): a phone cannot scan its own screen. */
export const StoreButtons = () => {
  const pathname = usePathname();

  return (
    <div className='flex gap-3'>
      {STORES.map((store) => (
        <a
          key={store.os}
          href={appLink(store.os, pathname)}
          onClick={() => trackEvent('app_banner_click', { os: store.os, placement: 'footer' })}
        >
          <Image
            alt={store.name}
            className='h-auto w-32'
            height={38}
            src={store.badge}
            width={128}
          />
        </a>
      ))}
    </div>
  );
};
