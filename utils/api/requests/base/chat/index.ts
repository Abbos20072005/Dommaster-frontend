import { api } from '@/utils/api/instance';

export const getChatMessages = (requestConfig?: RequestConfig) =>
  api.get<ChatMessagesResponse>('/base/chat/', requestConfig?.config);

export const postChatMessage = ({ data, config }: RequestConfig<FormData>) =>
  api.post<ChatMessageResponse>('/base/chat/', data, config);

/** the operator's answers up to `lastId` become read */
export const readChatMessages = (lastId: number) =>
  api.post<ApiResponse<{ read: number }>>('/base/chat/read/', { last_id: lastId });

export const getChatUnreadCount = () =>
  api.get<ApiResponse<{ count: number }>>('/base/chat/unread-count/');
