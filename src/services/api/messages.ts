/**
 * Messages API Service
 * Handles all Evolution GO message-related API calls
 */

import apiClient from './client';

export interface Message {
  key: {
    remoteJid: string;
    fromMe: boolean;
    id: string;
  };
  message: {
    conversation?: string;
    extendedTextMessage?: {
      text: string;
    };
    imageMessage?: {
      caption?: string;
      mimetype: string;
    };
    videoMessage?: {
      caption?: string;
      mimetype: string;
    };
    documentMessage?: {
      caption?: string;
      mimetype: string;
      fileName?: string;
    };
  };
  messageTimestamp: number;
  pushName?: string;
}

export interface SendTextMessagePayload {
  number: string;
  text: string;
}

export interface SendMediaMessagePayload {
  number: string;
  mediatype: 'image' | 'video' | 'audio' | 'document';
  media: string; // base64 or URL
  caption?: string;
  fileName?: string;
}

export interface MessagesResponse {
  message: string;
  data: Message[];
}

/**
 * Fetch messages from a chat
 * GET /chat/fetchMessages/:chatId
 * Requires instance token in apikey header
 */
export const fetchMessages = async (
  instanceToken: string,
  chatId: string,
  limit?: number
): Promise<Message[]> => {
  const params = limit ? { limit: limit.toString() } : {};
  const response = await apiClient.get<MessagesResponse>(
    `/chat/fetchMessages/${chatId}`,
    {
      headers: {
        apikey: instanceToken,
      },
      params,
    }
  );
  return response.data.data || [];
};

/**
 * Send a text message
 * POST /send/text
 * Requires instance token in apikey header
 */
export const sendTextMessage = async (
  instanceToken: string,
  payload: SendTextMessagePayload
): Promise<{ message: string; data: unknown }> => {
  const response = await apiClient.post<{
    message: string;
    data: unknown;
  }>(
    '/send/text',
    payload,
    {
      headers: {
        apikey: instanceToken,
      },
    }
  );
  return response.data;
};

/**
 * Send a media message
 * POST /send/media
 * Requires instance token in apikey header
 */
export const sendMediaMessage = async (
  instanceToken: string,
  payload: SendMediaMessagePayload
): Promise<{ message: string; data: unknown }> => {
  const response = await apiClient.post<{
    message: string;
    data: unknown;
  }>(
    '/send/media',
    payload,
    {
      headers: {
        apikey: instanceToken,
      },
    }
  );
  return response.data;
};

export default {
  fetchMessages,
  sendTextMessage,
  sendMediaMessage,
};
