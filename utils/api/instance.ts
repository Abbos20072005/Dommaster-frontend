import type { InternalAxiosRequestConfig } from 'axios';

import axios from 'axios';
import Cookies from 'js-cookie';
import { notFound } from 'next/navigation';
import * as React from 'react';

import { routing } from '@/i18n/routing';
import { COOKIES } from '@/utils/constants';

import { removeAuthTokens, setAuthTokens } from './authTokens';
import { useSessionStore } from './sessionStore';
import { getClientLocale } from './getClientLocale';
import { getClientToken } from './getClientToken';
import { getDeviceId } from './getDeviceId';
import { getServerLocale } from './getServerLocale';
import { getServerToken } from './getServerToken';

// In development the browser goes through `app/api/dev-proxy` (the API's CORS answers localhost
// with another port); the server and production call the API directly.
const baseURL =
  process.env.NODE_ENV === 'development' && typeof window !== 'undefined'
    ? '/api/dev-proxy/'
    : process.env.API_URL;

const api = axios.create({
  withCredentials: true,
  baseURL
});

const publicApi = axios.create({
  baseURL
});

// Server komponentda (RSC) React hook'lari (useState) bo'lmaydi — shu orqali uni klient komponentning
// serverdagi birinchi renderidan (SSR) ajratamiz. "use server" funksiyalarni (getServerLocale,
// getServerToken) faqat server komponentda chaqirish mumkin, SSR'da chaqirilsa Next.js xato beradi.
const isServerComponent = () => typeof window === 'undefined' && !('useState' in React);

// Backend ma'lumotlari (kategoriya, mahsulot nomlari va h.k.) tanlangan tilda qaytishi uchun
const getCurrentLocale = async (config: InternalAxiosRequestConfig<any>) => {
  // So'rovni chaqirgan joy tilni o'zi bergan bo'lsa (masalan useSuspenseQuery'da) — o'shani qoldiramiz
  if (config.headers['Accept-Language']) return config;

  if (typeof window !== 'undefined') {
    config.headers['Accept-Language'] = getClientLocale();
  } else if (isServerComponent()) {
    config.headers['Accept-Language'] = await getServerLocale();
  } else {
    config.headers['Accept-Language'] = routing.defaultLocale;
  }
  return config;
};

const attachAuthToken = async (config: InternalAxiosRequestConfig<any>) => {
  // Klient komponentning SSR'ida cookie'ni o'qib bo'lmaydi — token faqat brauzerda yoki server komponentda qo'shiladi
  const token =
    typeof window !== 'undefined'
      ? getClientToken()
      : isServerComponent()
        ? await getServerToken()
        : null;

  if (token && !(config as { _anonymous?: boolean })._anonymous) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

// A guest is told apart by the id of the browser (the funnel events, the guest counters). Only the
// browser sends it: the server-side requests have no browser.
const attachDeviceId = (config: InternalAxiosRequestConfig<any>) => {
  const id = getDeviceId();
  if (id) config.headers['X-Device-Id'] = id;
  return config;
};

api.interceptors.request.use(attachAuthToken);

api.interceptors.request.use(getCurrentLocale);

api.interceptors.request.use(attachDeviceId);

publicApi.interceptors.request.use(getCurrentLocale);

publicApi.interceptors.request.use(attachDeviceId);

// Bir vaqtda kelgan bir nechta 401 uchun refresh bitta marta chaqiriladi
let refreshPromise: Promise<string | null> | null = null;

const refreshAccessToken = async () => {
  const refresh = Cookies.get(COOKIES.REFRESH_TOKEN);
  if (!refresh) return null;

  try {
    const { data } = await axios.post(`${process.env.API_URL}auth/token/refresh/`, { refresh });
    // Spetsifikatsiyada javob shakli to'liq berilmagan — ma'lum variantlarni qabul qilamiz
    const accessToken: string | undefined =
      data?.result?.access_token ?? data?.result?.access ?? data?.access_token ?? data?.access;
    const refreshToken: string | undefined =
      data?.result?.refresh_token ?? data?.result?.refresh ?? data?.refresh_token ?? data?.refresh;
    if (!accessToken) return null;

    setAuthTokens(accessToken, refreshToken);
    return accessToken;
  } catch (error) {
    // no answer or a failing server says nothing about the session: the tokens are kept
    if (!axios.isAxiosError(error) || !error.response || error.response.status >= 500) throw error;
    return null;
  }
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 404) {
      notFound();
    }

    const original = error.config;
    // a server page with a token the API refuses is drawn as for a guest (BLD-772)
    if (
      error.response?.status === 401 &&
      typeof window === 'undefined' &&
      original?.headers?.Authorization
    ) {
      original._anonymous = true;
      delete original.headers.Authorization;
      return api(original);
    }
    if (
      error.response?.status === 401 &&
      typeof window !== 'undefined' &&
      original &&
      !original._retry
    ) {
      original._retry = true;
      refreshPromise ??= refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
      const accessToken = await refreshPromise;
      if (accessToken) {
        original.headers.Authorization = `Bearer ${accessToken}`;
        return api(original);
      }
      // the session is over: the cabinet asks to log in again and repeats the request after that
      if (original.headers?.Authorization) {
        const { relogin, setExpired } = useSessionStore.getState();
        if (!relogin) setExpired(true);
        else {
          // the old account does not exist any more: from here on a guest, the same request too
          removeAuthTokens();
          useSessionStore.setState({ lost: true });
          delete original.headers.Authorization;
          return api(original);
        }
      }
    }

    return Promise.reject(error);
  }
);

export { api, publicApi };
