/**
 * Chats API Service
 * Handles all Evolution GO chat-related API calls
 */

import apiClient from './client';

export interface Chat {
  id: string;
  name: string;
  unreadCount: number;
  isGroup: boolean;
  isMuted: boolean;
  isPinned: boolean;
  isArchived: boolean;
  lastMessage?: {
    message: string;
    timestamp: number;
  };
}

export interface ChatsResponse {
  message: string;
  data: Chat[];
}

/**
 * Fetch all chats for an instance
 * GET /chat/fetchChats
 * Requires instance token in apikey header
 */
export const fetchChats = async (instanceToken: string): Promise<Chat[]> => {
  const response = await apiClient.get<ChatsResponse>('/chat/fetchChats', {
    headers: {
      apikey: instanceToken,
    },
  });
  return response.data.data || [];
};

/**
 * Get chat by ID
 * GET /chat/fetchChat/:chatId
 * Requires instance token in apikey header
 */
export const fetchChat = async (
  instanceToken: string,
  chatId: string
): Promise<Chat> => {
  const response = await apiClient.get<{ message: string; data: Chat }>(
    `/chat/fetchChat/${chatId}`,
    {
      headers: {
        apikey: instanceToken,
      },
    }
  );
  return response.data.data;
};

export default {
  fetchChats,
  fetchChat,
};
