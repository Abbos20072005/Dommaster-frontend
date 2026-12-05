import React from 'react';

import type { Locale } from '@/i18n/routing';

/** drawn, not the emoji: Windows shows the flag emoji as the two letters of the country */
const FLAGS: Record<Locale, React.ReactNode> = {
  ru: (
    <>
      <path d='M0 0h18v4H0z' fill='#fff' />
      <path d='M0 4h18v4H0z' fill='#0039A6' />
      <path d='M0 8h18v4H0z' fill='#D52B1E' />
    </>
  ),
  uz: (
    <>
      <path d='M0 0h18v4H0z' fill='#0099B5' />
      <path d='M0 4h18v4H0z' fill='#fff' />
      <path d='M0 8h18v4H0z' fill='#1EB53A' />
      <path d='M0 3.75h18v.5H0zM0 7.75h18v.5H0z' fill='#CE1126' />
      <circle cx='3.2' cy='2' fill='#fff' r='1.3' />
      <circle cx='3.8' cy='2' fill='#0099B5' r='1.2' />
      <path d='M6 1h.7v.7H6zm1.5 0h.7v.7h-.7zm0 1.3h.7V3h-.7z' fill='#fff' />
    </>
  )
};

export const LocaleFlag = ({ locale }: { locale: Locale }) => (
  <svg
    aria-hidden
    className='h-3 w-[18px] shrink-0 rounded-[2px] ring-1 ring-black/10'
    viewBox='0 0 18 12'
  >
    {FLAGS[locale]}
  </svg>
);
