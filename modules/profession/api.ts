import { api, publicApi } from '@/utils/api/instance';

/** where the choice was made: after the login, after an order, or in the profile (BLD-787) */
export type ProfessionSource = 'after_order' | 'login' | 'profile';

export const getProfessions = () => publicApi.get<ApiResponse<Profession[]>>('/auth/professions/');

export const postProfession = (data: { profession: string; source: ProfessionSource }) =>
  api.post<UserResponse>('/auth/customer/profession/', { platform: 'site', ...data });

export const deleteProfession = () => api.delete<UserResponse>('/auth/customer/profession/');

export const postProfessionSkip = () => api.post<UserResponse>('/auth/customer/profession/skip/');
