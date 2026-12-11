import Script from 'next/script';

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

/**
 * Google Tag Manager on every page, before any choice about the cookies (BLD-625): until it, the
 * consent mode is "all denied" and the Google tags send pings without cookies; the other tags must
 * be held back by their consent settings inside GTM. The consent default of `lib/consent` is
 * pushed with the scripts of the page, so it is in the dataLayer before this one.
 *
 * It is loaded at the first touch, key or scroll of the visitor, or 3 seconds after the page has
 * loaded, whichever comes first (BLD-674): GTM and the Google tag took 1.5 s of the main thread
 * right after the page became interactive, when the first taps are slowest (INP). Events pushed to
 * the dataLayer meanwhile are kept and read by GTM when it starts.
 */
export const GoogleTagManager = () =>
  GTM_ID ? (
    <Script id='gtm' strategy='afterInteractive'>
      {`window.dataLayer=window.dataLayer||[];(function(){var done=false;var events=['pointerdown','keydown','scroll','touchstart'];function load(){if(done)return;done=true;events.forEach(function(e){removeEventListener(e,load)});window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id=${GTM_ID}';document.head.appendChild(s)}events.forEach(function(e){addEventListener(e,load,{passive:true,once:true})});if(document.readyState==='complete')setTimeout(load,3000);else addEventListener('load',function(){setTimeout(load,3000)})})();`}
    </Script>
  ) : null;
