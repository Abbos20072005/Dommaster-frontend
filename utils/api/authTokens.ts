import Cookies from 'js-cookie';

import { clearUserId } from '@/lib/userId';
import { COOKIES } from '@/utils/constants';

export const setAuthTokens = (accessToken: string, refreshToken?: string) => {
  const options = {
    path: '/',
    sameSite: 'lax',
    secure: window.location.protocol === 'https:'
  } as const;

  Cookies.set(COOKIES.ACCESS_TOKEN, accessToken, options);
  if (refreshToken) Cookies.set(COOKIES.REFRESH_TOKEN, refreshToken, options);
};

/** The end of a session: a logout or a token the server no longer takes. */
export const removeAuthTokens = () => {
  Cookies.remove(COOKIES.ACCESS_TOKEN);
  Cookies.remove(COOKIES.REFRESH_TOKEN);
  clearUserId();
};
