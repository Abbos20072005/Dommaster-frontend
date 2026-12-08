import { useQuery, useQueryClient } from '@tanstack/react-query';
import Cookies from 'js-cookie';

import { removeAuthTokens } from '@/utils/api/authTokens';
import { getMe } from '@/utils/api/requests';
import { COOKIES } from '@/utils/constants';

export const useAuth = () => {
  const getUsersMeQuery = useQuery({
    queryKey: ['auth', 'me'],
    enabled: !!Cookies.get(COOKIES.ACCESS_TOKEN),
    queryFn: () => getMe()
  });

  const user = getUsersMeQuery.data?.data.result;

  const queryClient = useQueryClient();

  const reset = () => {
    removeAuthTokens();
    queryClient.clear();
  };

  return {
    user,
    reset,
    ...getUsersMeQuery
  };
};
