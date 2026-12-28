import { api } from '@/utils/api/instance';

type Id = number | string;

export const getProjectEstimates = (projectId: Id, status?: EstimateStatus) =>
  api.get<ApiResponse<ProjectEstimates>>(`/pro/projects/${projectId}/estimates/`, {
    params: { status }
  });

export const postEstimate = (projectId: Id, name: string) =>
  api.post<ApiResponse<Estimate>>(`/pro/projects/${projectId}/estimates/`, { name });

export const postProjectEstimateItems = (
  projectId: Id,
  data: EstimateItemsBody & { request_id: string }
) =>
  api.post<ApiResponse<{ estimate: EstimateDetail; skipped: { name: string }[] }>>(
    `/pro/projects/${projectId}/estimate-items/`,
    data
  );

export const getEstimate = (id: Id) =>
  api.get<ApiResponse<EstimateDetail>>(`/pro/estimates/${id}/`);

export const patchEstimate = (id: Id, data: { name?: string; status?: EstimateStatus }) =>
  api.patch<ApiResponse<Estimate>>(`/pro/estimates/${id}/`, data);

export const deleteEstimate = (id: Id) => api.delete(`/pro/estimates/${id}/`);

export const patchEstimateItem = (id: Id, productId: number, quantity: number) =>
  api.patch<ApiResponse<EstimateChange>>(`/pro/estimates/${id}/items/${productId}/`, { quantity });

export const deleteEstimateItem = (id: Id, productId: number) =>
  api.delete<ApiResponse<EstimateChange>>(`/pro/estimates/${id}/items/${productId}/`);

export const restoreEstimateItem = (id: Id, productId: number) =>
  api.post<ApiResponse<EstimateChange>>(`/pro/estimates/${id}/items/${productId}/restore/`);

export const postEstimateUsage = (
  id: Id,
  productId: number,
  data: { mode: EstimateUsage['mode']; quantity?: number; request_id: string }
) =>
  api.post<ApiResponse<EstimateChange>>(`/pro/estimates/${id}/items/${productId}/usages/`, {
    platform: 'site',
    ...data
  });

export const getEstimateUsages = (id: Id, productId: number) =>
  api.get<ApiResponse<Pagination<EstimateUsage>>>(`/pro/estimates/${id}/usages/`, {
    params: { product_id: productId, page_size: 50 }
  });

export const deleteEstimateUsage = (usageId: number) =>
  api.delete<ApiResponse<EstimateChange>>(`/pro/estimates/usages/${usageId}/`);

export const postEstimateToCart = (id: Id, productIds?: number[]) =>
  api.post<ApiResponse<EstimateToCart>>(
    `/pro/estimates/${id}/to-cart/`,
    productIds ? { product_ids: productIds } : {}
  );
