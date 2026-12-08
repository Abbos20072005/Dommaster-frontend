import { useQuery, useQueryClient } from '@tanstack/react-query';

import { removeAuthTokens } from '@/utils/api/authTokens';
import { getMe } from '@/utils/api/requests';

export const useAuth = () => {
  const getUsersMeQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => getMe()
  });

  const user = getUsersMeQuery.data?.data;

  const queryClient = useQueryClient();

  const reset = () => {
    removeAuthTokens();
    queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
  };

  return {
    user,
    reset,
    ...getUsersMeQuery
  };
};
