import type { Metadata, Viewport } from 'next';

import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import { Inter, Roboto_Mono } from 'next/font/google';
import { cookies, headers } from 'next/headers';
import { notFound } from 'next/navigation';
import NextTopLoader from 'nextjs-toploader';
import React from 'react';

import type { Locale } from '@/i18n/routing';

import {
  AppBanner,
  AppFooter,
  AppHeader,
  BottomNav,
  FloatingActions,
  ProjectContextBar
} from '@/components/layout';
import { CrawlerNav } from '@/components/layout/CrawlerNav';
import { ReloginNotice } from '@/components/layout/ReloginNotice';
import { Providers } from '@/components/Providers';
import { Analytics } from '@/components/Analytics';
import { CookieBanner } from '@/components/CookieBanner';
import { DeviceProvider } from '@/components/DeviceProvider';
import { isPhoneUserAgent } from '@/lib/device';
import { APP_BANNER_CLOSED_COOKIE, IOS_APP_ID, appOs, isIosSafari } from '@/lib/appStores';
import { GoogleTagManager } from '@/components/GoogleTagManager';
import { MicrosoftClarity } from '@/components/MicrosoftClarity';
import { TelegramWebAppInit } from '@/components/TelegramWebAppInit';
import { Toaster } from '@/components/ui/sonner';
import { ProfessionDialog } from '@/modules/profession';
import { routing } from '@/i18n/routing';
import { getCanonicalMetadata } from '@/lib/canonical';
import { getBrandListingCanonical } from '@/lib/filterPages';
import { getHreflang } from '@/lib/hreflang';
import { splitLocale } from '@/lib/localePath';
import { RELOGIN_NOTICE_UNTIL } from '@/lib/features';
import { cn } from '@/lib/utils';
import { AssistantLauncher } from '@/modules/assistant';
import { BASE_URL, COOKIES } from '@/utils/constants';

import '@/styles/globals.css';

const fontSans = Inter({
  variable: '--font-inter-sans',
  subsets: ['latin', 'cyrillic']
});

const fontMono = Roboto_Mono({
  variable: '--font-roboto-mono',
  subsets: ['latin', 'cyrillic']
});

interface Props {
  children: React.ReactNode;
  params: Promise<{ locale: Locale }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();
  // set by the proxy: the canonical address of every page is built from the request
  const requestHeaders = await headers();

  const pathname = requestHeaders.get('x-pathname');
  const search = requestHeaders.get('x-search');
  const canonical = getCanonicalMetadata(pathname, search);
  // the same page in the other language (hreflang ru / uz / x-default)
  const hreflang = await getHreflang(pathname, search);
  // a catalog listing with a brand picked: the filter page of the brand is its canonical, and
  // one without a page is closed to search engines
  const brandListing = await getBrandListingCanonical(pathname, search);

  return {
    ...canonical,
    ...(isIosSafari(requestHeaders.get('user-agent')) ? { itunes: { appId: IOS_APP_ID } } : {}),
    ...(brandListing && !brandListing.canonical ? { robots: { index: false, follow: true } } : {}),
    alternates: {
      ...canonical.alternates,
      ...(brandListing?.canonical ? { canonical: brandListing.canonical } : {}),
      ...hreflang
    },
    metadataBase: new URL(BASE_URL),
    title: {
      default: t('metadata.title.default'),
      template: `%s - ${t('metadata.title.template')}`
    },
    description: t('metadata.description'),
    icons: {
      icon: {
        url: '/favicon.ico',
        type: 'image/x-icon'
      },
      shortcut: {
        url: '/favicon-16x16.png',
        type: 'image/png'
      },
      apple: {
        url: '/apple-touch-icon.png',
        type: 'image/png'
      }
    },
    verification: {
      google: 'lv09WTXqHseTIi7QrNrGB3JgW9XDVKrt0NA0BjOQe6o',
      yandex: '1d7cee3af458d9fb',
      other: {
        'facebook-domain-verification': '9zxayv44ubae6uuet3v9eq72r5b3dh'
      }
    },
    openGraph: {
      title: t('metadata.title.default'),
      description: t('metadata.description'),
      images: [
        {
          url: `${BASE_URL}/og.jpg`,
          width: 900,
          height: 600,
          alt: t('metadata.title.default')
        }
      ],
      type: 'website'
    },
    twitter: {
      card: 'summary_large_image',
      title: t('metadata.title.default'),
      description: t('metadata.description'),
      images: [
        {
          url: `${BASE_URL}/og.jpg`,
          width: 900,
          height: 600,
          alt: t('metadata.title.default')
        }
      ]
    }
  };
}

// zoom by pinch stays enabled (accessibility): no maximumScale / userScalable limits
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1
};

const RootLayout = async ({ children, params }: Readonly<Props>) => {
  // Ensure that the incoming `locale` is valid
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  const userAgent = (await headers()).get('user-agent');
  const phone = isPhoneUserAgent(userAgent);
  // iPhone Safari shows Apple's banner (see generateMetadata), never both
  const bannerOs =
    isIosSafari(userAgent) || (await cookies()).has(APP_BANNER_CLOSED_COOKIE)
      ? null
      : appOs(userAgent);

  // a catalog, brand or product has its own address in each language: without it the language
  // link of the footer led a crawler to a redirect (BLD-734)
  const pathname = (await headers()).get('x-pathname');
  const languages = (await getHreflang(pathname, null))?.languages as
    | Record<'ru' | 'uz', string>
    | undefined;
  const pathOf = (url: string) => splitLocale(new URL(url).pathname).path;
  const alternates =
    pathname && languages
      ? { from: splitLocale(pathname).path, ru: pathOf(languages.ru), uz: pathOf(languages.uz) }
      : undefined;

  return (
    <html
      className={cn(fontSans.variable, fontMono.variable, 'antialiased')}
      lang={locale}
      suppressHydrationWarning
    >
      <body className='flex min-h-screen flex-col font-sans antialiased'>
        <NextIntlClientProvider>
          <Providers>
            <DeviceProvider phone={phone}>
              <NextTopLoader height={5} color='var(--secondary)' showSpinner={false} />
              <TelegramWebAppInit />
              <Analytics />
              <GoogleTagManager />
              <MicrosoftClarity />
              {bannerOs && <AppBanner os={bannerOs} />}
              <ProjectContextBar />
              <AppHeader />
              <CrawlerNav />
              <main className='flex-1'>{children}</main>
              <AppFooter alternates={alternates} />
              <BottomNav />
              <Toaster />
              <ProfessionDialog />
              <ReloginNotice active={Date.now() < Date.parse(RELOGIN_NOTICE_UNTIL)} />
              <FloatingActions />
              <AssistantLauncher />
              <CookieBanner chosen={(await cookies()).has(COOKIES.CONSENT_CHOSEN)} />
            </DeviceProvider>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
};
export default RootLayout;
