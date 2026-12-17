export type AppOs = 'ios' | 'android';

export const APP_STORE_LINKS: Record<AppOs, string> = {
  android: 'https://play.google.com/store/apps/details?id=uz.buildex.app',
  ios: 'https://apps.apple.com/uz/app/buildex-go-qurilish-bozori/id6843895737'
};

export const APP_BANNER_CLOSED_COOKIE = 'app_banner_closed';

/** The store of a phone; `null` when unknown or inside an app's own browser (a WebView). */
export const appOs = (userAgent: string | null): AppOs | null => {
  if (!userAgent) return null;
  if (/iPhone|iPad|iPod/.test(userAgent)) return userAgent.includes('Safari/') ? 'ios' : null;
  if (userAgent.includes('Android')) return userAgent.includes('; wv)') ? null : 'android';
  return null;
};
