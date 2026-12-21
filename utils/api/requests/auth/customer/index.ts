import { api } from '@/utils/api/instance';

export const getMe = (requestConfig?: RequestConfig) =>
  api.get<UserResponse>('/auth/auth/me/', requestConfig?.config);

export const patchMe = ({ data, config }: RequestConfig<UserPatchRequest>) =>
  api.patch<UserResponse>('/auth/customer/update/', data, config);

/** the customer changes their own type: regular `user` or `prorab` (PRO); at most 3 times a day */
export const postCustomerRole = ({
  data,
  config
}: RequestConfig<{ role: UserRole; platform: 'site' }>) =>
  api.post('/auth/customer/role/', data, config);
