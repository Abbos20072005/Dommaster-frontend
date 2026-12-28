import React from 'react';

import { COOKIES } from '@/utils/constants';

import { pushSavedUserId } from './userId';

/**
 * BLD-575: the choice about the cookies. The tag manager is on every page (BLD-625, see
 * `components/GoogleTagManager`), so what runs and what sets a cookie is decided by the consent
 * mode signals and the `cookie_consent` event (`consent_analytics`, `consent_ads`) inside GTM.
 */
export interface Consent {
  analytics: boolean;
  ads: boolean;
}

const STORAGE_KEY = 'cookie_consent';
const OPEN_EVENT = 'cookie-settings';
const listeners = new Set<() => void>();
/** `undefined`: not read yet; `null`: the visitor has not chosen */
let current: Consent | null | undefined;

/** for the server (BLD-645): the choice itself stays in the storage of the browser */
const markChosen = () => {
  document.cookie = `${COOKIES.CONSENT_CHOSEN}=1;path=/;max-age=31536000;samesite=lax`;
};

export const getConsent = (): Consent | null => {
  if (current !== undefined) return current;
  current = null;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (typeof saved?.analytics === 'boolean' && typeof saved?.ads === 'boolean') {
      current = { analytics: saved.analytics, ads: saved.ads };
      markChosen();
    }
  } catch {
    // no storage: asked again on the next visit
  }
  return current;
};

// the tag manager reads a command only as an `arguments` object, not as an array
function gtag(..._command: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments as unknown as Record<string, unknown>);
}

const signals = ({ analytics, ads }: Consent) => {
  const of = (allowed: boolean) => (allowed ? 'granted' : 'denied');
  return {
    analytics_storage: of(analytics),
    ad_storage: of(ads),
    ad_user_data: of(ads),
    ad_personalization: of(ads)
  };
};

const announce = (consent: Consent) => {
  gtag('consent', 'update', signals(consent));
  // Clarity is only on the production domain (`components/MicrosoftClarity`)
  const { ad_storage, analytics_storage } = signals(consent);
  window.clarity?.('consentv2', {
    ad_Storage: ad_storage,
    analytics_Storage: analytics_storage
  });
  window.dataLayer?.push({
    event: 'cookie_consent',
    consent_analytics: consent.analytics,
    consent_ads: consent.ads
  });
};

/** The cookies of GA4 / Metrika / the ad tags that an earlier visit (or choice) has left. */
const removeCookies = ({ analytics, ads }: Consent) => {
  const refused = [!analytics && /^(_ga|_gid|_gat|_ym)/, !ads && /^(_gcl|_fbp)/].filter(
    (pattern): pattern is RegExp => !!pattern
  );
  const parts = window.location.hostname.split('.');
  // the cookie may belong to the host or to the whole domain (".buildex.uz")
  const domains = ['', ...parts.slice(0, -1).map((_, i) => `;domain=.${parts.slice(i).join('.')}`)];

  document.cookie.split('; ').forEach((cookie) => {
    const name = cookie.split('=')[0];
    if (!refused.some((pattern) => pattern.test(name))) return;
    domains.forEach((domain) => {
      document.cookie = `${name}=;path=/;max-age=0${domain}`;
    });
  });
};

export const setConsent = (next: Consent) => {
  const previous = getConsent();
  current = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // kept for this page view only
  }
  markChosen();
  removeCookies(next);
  announce(next);
  // a script that is already running cannot be stopped: a withdrawn consent reloads the page
  if ((previous?.analytics && !next.analytics) || (previous?.ads && !next.ads)) {
    window.location.reload();
    return;
  }
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** `undefined` on the server and during hydration: the choice is not known there. */
export const useConsent = () => React.useSyncExternalStore(subscribe, getConsent, () => undefined);

/** "Cookie settings" of the footer. */
export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN_EVENT));

export const onOpenCookieSettings = (listener: () => void) => {
  window.addEventListener(OPEN_EVENT, listener);
  return () => window.removeEventListener(OPEN_EVENT, listener);
};

// before anything of the tag manager: all denied, then who the customer is, then the saved choice
if (typeof window !== 'undefined') {
  gtag('consent', 'default', signals({ analytics: false, ads: false }));
  pushSavedUserId();
  const saved = getConsent();
  if (saved) announce(saved);
}
