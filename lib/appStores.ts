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

/**
 * Where a phone's button leads: the app when it is installed. Android: an `intent://` link opens the
 * same page in the app and falls back to Google Play. iOS: Safari never opens a Universal Link of the
 * domain it is on and the app's URL scheme is not known, so the App Store page («Open» is there).
 */
export const appLink = (os: AppOs, path: string) =>
  os === 'ios'
    ? APP_STORE_LINKS.ios
    : `intent://buildex.uz${path}#Intent;scheme=https;package=uz.buildex.app;S.browser_fallback_url=${encodeURIComponent(APP_STORE_LINKS.android)};end`;
