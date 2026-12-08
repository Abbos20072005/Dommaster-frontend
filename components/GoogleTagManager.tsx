import Script from 'next/script';

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

/**
 * Google Tag Manager on every page, before any choice about the cookies (BLD-625): until it, the
 * consent mode is "all denied" and the Google tags send pings without cookies; the other tags must
 * be held back by their consent settings inside GTM. The consent default of `lib/consent` is
 * pushed with the scripts of the page, so it is in the dataLayer before this `afterInteractive` one.
 */
export const GoogleTagManager = () =>
  GTM_ID ? (
    <Script id='gtm' strategy='afterInteractive'>
      {`window.dataLayer=window.dataLayer||[];window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id=${GTM_ID}';document.head.appendChild(s);`}
    </Script>
  ) : null;
