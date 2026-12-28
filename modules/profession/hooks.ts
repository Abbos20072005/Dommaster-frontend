import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale } from 'next-intl';

import { trackEvent } from '@/lib/analytics';
import { useAuth } from '@/modules/auth';

import type { ProfessionSource } from './api';

import { getProfessions } from './api';

export const useProfessions = (enabled = true) => {
  const locale = useLocale();
  const query = useQuery({
    queryKey: ['professions', locale],
    enabled,
    queryFn: getProfessions
  });
  return query.data?.data.result ?? [];
};

/** the code of the signed in customer's trade: the home page is ordered by it */
export const useProfessionCode = () => useAuth().user?.profession?.code;

/** The profile of the answer replaces the cached one, so PRO and the home page change at once. */
export const useSaveUser = () => {
  const queryClient = useQueryClient();
  return (response: { data: UserResponse }) => queryClient.setQueryData(['auth', 'me'], response);
};

/** only the code goes to the analytics, never the name or the phone */
export const trackProfession = (event: string, profession: string, source: ProfessionSource) => {
  trackEvent(event, { profession, source });
  if (event === 'profession_select') trackEvent('user_properties', { profession });
};
