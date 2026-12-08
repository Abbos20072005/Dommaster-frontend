import Cookies from 'js-cookie';

import { COOKIES } from '@/utils/constants';

/**
 * `user_id` of the dataLayer (BLD-627): the internal id of the signed in customer, never the phone.
 * Nothing is pushed for a guest, and `null` after a logout.
 */
const STORAGE_KEY = 'analytics_user_id';

/** what this page view has already told the dataLayer */
let sent: string | null = null;

const push = (userId: string | null) => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ user_id: userId });
  sent = userId;
};

export const setUserId = (id: string | number) => {
  const userId = String(id);
  try {
    localStorage.setItem(STORAGE_KEY, userId);
  } catch {
    // no storage: the id comes with the profile on every page
  }
  if (userId !== sent) push(userId);
};

export const clearUserId = () => {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // no storage
  }
  if (sent || saved) push(null);
};

/** At the start of a page, before its events: the id kept from the earlier pages. */
export const pushSavedUserId = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return;
    // the session ended with the browser: this is a guest now
    if (Cookies.get(COOKIES.ACCESS_TOKEN)) push(saved);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // no storage
  }
};
