import { api } from './api';
import type { ApiResponse, PaginatedResponse } from '@config/api';
import type { Message, SendMessageRequest } from '@types';

export interface Conversation {
  _id: string;
  transaction: {
    _id: string;
    post_id: {
      _id: string;
      title: string;
      images: string[];
    };
    status: string;
  };
  participant: {
    _id: string;
    full_name?: string;
    avatar?: string;
    phone: string;
  };
  lastMessage: {
    _id: string;
    content: string;
    message_type: string;
    sender_id: string | { _id: string; full_name?: string; avatar?: string };
    createdAt: string;
  } | null;
  unreadCount: number;
  updatedAt: string;
}

/**
 * Message Service
 * Handles message-related API calls
 */
class MessageService {
  /**
   * Get conversations list
   */
  async getConversations(params?: {
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<PaginatedResponse<Conversation> | { conversations: Conversation[] }>> {
    return api.get<PaginatedResponse<Conversation> | { conversations: Conversation[] }>(
      '/messages/conversations',
      {
        params,
      },
    );
  }

  /**
   * Get messages by transaction ID
   */
  async getMessages(
    transactionId: string,
    params?: {
      page?: number;
      limit?: number;
    },
  ): Promise<ApiResponse<PaginatedResponse<Message> | { messages: Message[] }>> {
    return api.get<PaginatedResponse<Message> | { messages: Message[] }>(
      `/messages/transactions/${transactionId}`,
      {
        params,
      },
    );
  }

  /**
   * Send message
   */
  async sendMessage(
    transactionId: string,
    data: SendMessageRequest,
  ): Promise<ApiResponse<{ message: Message }>> {
    return api.post<{ message: Message }>(
      `/messages/transactions/${transactionId}/send`,
      data,
      {
        showSuccessToast: false,
      },
    );
  }

  /**
   * Mark messages as read
   */
  async markAsRead(
    transactionId: string,
    messageIds: string[],
  ): Promise<ApiResponse<null>> {
    return api.put<null>(
      `/messages/transactions/${transactionId}/read`,
      { message_ids: messageIds },
      {
        showSuccessToast: false,
      },
    );
  }

  /**
   * Get unread count
   */
  async getUnreadCount(
    transactionId: string,
  ): Promise<ApiResponse<{ unread_count: number }>> {
    return api.get<{ unread_count: number }>(
      `/messages/transactions/${transactionId}/unread`,
    );
  }
}

export const messageService = new MessageService();
export default messageService;

