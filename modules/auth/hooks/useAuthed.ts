import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';

import { removeAuthTokens } from '@/utils/api/authTokens';
import { getMe } from '@/utils/api/requests';

export const useAuthed = () => {
  const getUsersMeQuery = useSuspenseQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => getMe()
  });

  const user = getUsersMeQuery.data.data.result;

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
