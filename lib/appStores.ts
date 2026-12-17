export type AppOs = 'ios' | 'android';

export const APP_STORE_LINKS: Record<AppOs, string> = {
  android: 'https://play.google.com/store/apps/details?id=uz.buildex.app',
  ios: 'https://apps.apple.com/uz/app/buildex-go-qurilish-bozori/id6843895737'
};

/**
 * Safari on an iPhone gets Apple's own Smart App Banner instead of ours: only its «Open» reaches the
 * installed app. Other iOS browsers do not show it, so they keep our banner.
 */
export const IOS_APP_ID = '6843895737';
export const isIosSafari = (userAgent: string | null) =>
  appOs(userAgent) === 'ios' &&
  /Version\/.*Safari\//.test(userAgent!) &&
  !/CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser/.test(userAgent!);

export const APP_BANNER_CLOSED_COOKIE = 'app_banner_closed';

/** The store of a phone; `null` when unknown or inside an app's own browser (a WebView). */
export const appOs = (userAgent: string | null): AppOs | null => {
  if (!userAgent) return null;
  if (/iPhone|iPad|iPod/.test(userAgent)) return userAgent.includes('Safari/') ? 'ios' : null;
  if (userAgent.includes('Android')) return userAgent.includes('; wv)') ? null : 'android';
  return null;
};

/** The screen of the app for a page of the site (`/product/{slug}-{id}`), the home screen otherwise. */
const appPath = (pathname: string) => {
  const id = pathname.match(/\/product\/[^/]*?(\d+)\/?$/)?.[1];
  return id ? `product/${id}` : 'home';
};

/**
 * Where a phone's button leads: the app when it is installed (`buildex://`). Android: `intent://`
 * falls back to Google Play by itself. iOS: the App Store address, `openIosApp` tries the app first.
 */
export const appLink = (os: AppOs, pathname: string) =>
  os === 'ios'
    ? APP_STORE_LINKS.ios
    : `intent://${appPath(pathname)}#Intent;scheme=buildex;package=uz.buildex.app;S.browser_fallback_url=${encodeURIComponent(APP_STORE_LINKS.android)};end`;

/** Opens the app on an iPhone; the page still in sight 2 s later means there is none. */
export const openIosApp = (pathname: string) => {
  let opened = false;
  const mark = () => {
    opened = true;
  };
  window.addEventListener('blur', mark);
  document.addEventListener('visibilitychange', mark);

  window.location.href = `buildex://${appPath(pathname)}`;

  setTimeout(() => {
    window.removeEventListener('blur', mark);
    document.removeEventListener('visibilitychange', mark);
    if (!opened) window.location.href = APP_STORE_LINKS.ios;
  }, 2000);
};
