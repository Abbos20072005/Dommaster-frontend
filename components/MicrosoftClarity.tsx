import Script from 'next/script';

/**
 * Microsoft Clarity (BLD-780): clicks, scroll and session recordings. Only on the production domain,
 * so that dev, staging and previews are not recorded. It is told the choice about the cookies
 * (`lib/consent` tells it a later change): without consent it sets no cookies.
 */
export const MicrosoftClarity = () => (
  <Script id='ms-clarity' strategy='afterInteractive'>
    {`(function(c,l,a,r,i,t,y){
if(!/^(www\\.)?buildex\\.uz$/.test(c.location.hostname))return;
c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
var s={};try{s=JSON.parse(c.localStorage.getItem('cookie_consent'))||{}}catch(e){}
c[a]('consentv2',{ad_Storage:s.ads?'granted':'denied',analytics_Storage:s.analytics?'granted':'denied'});
t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
})(window, document, "clarity", "script", "zqax9leyrb");`}
  </Script>
);
