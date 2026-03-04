import api from './api';
import { TarotReading, PaginatedResponse } from '../types';

export interface TarotHistoryResponse {
  readings?: TarotReading[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPage: number;
  };
  requiresAuth?: boolean;
}

const tarotService = {
  drawDailyCard: (question?: string, deviceId?: string) => {
    return api.post<{ reading: TarotReading }>('/tarot/daily', {
      question,
      device_id: deviceId ?? undefined,
    });
  },

  drawSpread: (type: string, question: string) => {
    return api.post<{ reading: TarotReading }>('/tarot/spread', {
      type,
      question,
    });
  },

  getHistory: (page: number = 1, limit: number = 10) => {
    return api.get<TarotHistoryResponse | PaginatedResponse<TarotReading>>(
      '/tarot/history',
      { params: { page, limit } },
    );
  },

  mergeAnonymousHistory: (deviceId: string) => {
    return api.post<{ merged: number }>('/tarot/merge-anonymous', {
      device_id: deviceId,
    });
  },

  /**
   * Tạo yêu cầu hỏi chuyên gia (trả phí 1 lần)
   * Public - không cần đăng nhập
   */
  createExpertRequest: (data: { question: string; contact: string }) => {
    return api.post<{
      id: string;
      amount: number;
      transfer_content: string;
    }>('/tarot/expert-request', data, {
      showLoading: true,
    });
  },

  /**
   * User xác nhận đã chuyển khoản cho yêu cầu chuyên gia
   */
  confirmExpertPayment: (id: string) => {
    return api.post(`/tarot/expert-request/${id}/confirm`, {});
  },
};

export default tarotService;
