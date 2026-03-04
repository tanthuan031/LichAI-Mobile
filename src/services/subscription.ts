import { api } from './api';
import type { ApiResponse } from '@config/api';
import type {
  SubscriptionPackage,
  PaymentOrder,
  AdminBankAccount,
  CreatePaymentOrderRequest,
  ConfirmPaymentRequest,
  PaymentOrderStatus,
} from '@types';

/**
 * Subscription Service
 * Handles subscription packages and payment orders
 */
class SubscriptionService {
  /**
   * Lấy danh sách gói đang bán (public)
   */
  async getPackages(): Promise<
    ApiResponse<{ packages: SubscriptionPackage[] }>
  > {
    return api.get<{ packages: SubscriptionPackage[] }>(
      '/subscription/packages',
    );
  }

  /**
   * Lấy thông tin tài khoản ngân hàng admin (public)
   */
  async getAdminBankAccount(): Promise<ApiResponse<AdminBankAccount>> {
    return api.get<AdminBankAccount>('/subscription/admin-bank-account');
  }

  /**
   * Tạo đơn thanh toán mới (require auth)
   */
  async createPaymentOrder(
    data: CreatePaymentOrderRequest,
  ): Promise<ApiResponse<{ payment_order: PaymentOrder }>> {
    return api.post<{ payment_order: PaymentOrder }>(
      '/subscription/payment/create',
      data,
      {
        showSuccessToast: true,
      },
    );
  }

  /**
   * User xác nhận đã chuyển khoản (require auth)
   */
  async confirmPayment(
    orderId: string,
    data: ConfirmPaymentRequest,
  ): Promise<ApiResponse<{ payment_order: PaymentOrder }>> {
    return api.post<{ payment_order: PaymentOrder }>(
      `/subscription/payment/${orderId}/confirm`,
      data,
      {
        showSuccessToast: true,
      },
    );
  }

  /**
   * Lấy lịch sử thanh toán của user (require auth)
   */
  async getPaymentHistory(params?: {
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<{ orders: PaymentOrder[]; pagination?: any }>> {
    return api.get<{ orders: PaymentOrder[]; pagination?: any }>(
      '/subscription/payment/history',
      { params },
    );
  }
}

export const subscriptionService = new SubscriptionService();
export default subscriptionService;
