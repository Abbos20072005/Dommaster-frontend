import { trackEvent } from '@/lib/analytics';

/** The tracker of PM Expert (`track.js`, loaded by GTM): it may be missing (CSP, an ad blocker). */
declare global {
  interface Window {
    pmTrack?: { callback?: (data: { name: string; phone: string; comment: string }) => void };
  }
}

export type CallbackLocation = 'header' | 'product' | 'cart';

const STORAGE_KEY = 'callback_requests';
const LIMIT = 3;
const WINDOW_MS = 60 * 60 * 1000;
const sentInMemory: number[] = [];

/** the moments of the requests sent from this device in the last hour */
const recentRequests = () => {
  const now = Date.now();
  let stored: number[] = [];
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (Array.isArray(parsed)) stored = parsed.filter((time) => typeof time === 'number');
  } catch {
    // no storage: only the ones of this page view are counted
  }
  return [...new Set([...stored, ...sentInMemory])].filter((time) => now - time < WINDOW_MS);
};

/** The address `track.js` itself posts to; the key is the public `data-key` of its tag in GTM. */
const PM_EXPERT_URL = 'https://pmmarketing.uz/api/funnel/in/d36a389fd5cef48da57d0d29e3f13102';

/**
 * Without the consent to cookies the tracker is not on the page (BLD-575), but the request must
 * still arrive: it goes to the same address with no cookie and no marks of the advertising.
 */
const sendWithoutTracker = (data: { name: string; phone: string; comment: string }) => {
  void fetch(PM_EXPERT_URL, {
    method: 'POST',
    mode: 'no-cors',
    credentials: 'omit',
    keepalive: true,
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({
      event: 'callback',
      // the tracker's format of the visitor's id; a new one every time, nothing is stored
      visitor_id: `v${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`,
      page: window.location.pathname,
      ...data
    })
  }).catch(() => {});
};

/** BLD-572: not more than 3 requests an hour from one device (the cheapest protection from spam). */
export const callbackLimitReached = () => recentRequests().length >= LIMIT;

/**
 * A request is accepted: it goes to PM Expert (through `pmTrack.callback`, or directly without the
 * tracker; PM Expert puts it into the Telegram chat of the leads) and `generate_lead` goes to GA4.
 * Both are fire-and-forget: a failure must not break the form or show an error.
 */
export const sendCallbackRequest = (
  data: { name: string; phone: string; comment: string },
  location: CallbackLocation
) => {
  sentInMemory.push(Date.now());
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recentRequests()));
  } catch {
    // kept in memory only
  }
  try {
    if (window.pmTrack?.callback) window.pmTrack.callback(data);
    else sendWithoutTracker(data);
  } catch {
    // the tracker failed: the customer still gets his confirmation
  }
  // `form_name` is what the trigger of GTM and the reports read (BLD-630)
  trackEvent('generate_lead', {
    form_name: 'callback',
    lead_source: 'callback',
    form_location: location
  });
};
