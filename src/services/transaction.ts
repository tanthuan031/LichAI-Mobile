import { api } from './api';
import type { ApiResponse } from '@config/api';
import type {
  Transaction,
  CreateTransactionRequest,
  UploadPaymentProofRequest,
  DisputeTransactionRequest,
  PaginatedResponse,
} from '@types';

/**
 * Transaction Service
 * Handles transaction-related API calls
 */
class TransactionService {
  /**
   * Create new transaction
   */
  async createTransaction(
    data: CreateTransactionRequest,
  ): Promise<ApiResponse<{ transaction: Transaction }>> {
    return api.post<{ transaction: Transaction }>('/transactions', data, {
      showSuccessToast: false,
    });
  }

  /**
   * Get my transactions
   */
  async getMyTransactions(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<PaginatedResponse<Transaction>>> {
    return api.get<PaginatedResponse<Transaction>>('/transactions/me', {
      params,
      showLoading: true,
    });
  }

  /**
   * Get transactions by post ID (for seller)
   */
  async getTransactionsByPost(
    postId: string,
    params?: {
      page?: number;
      limit?: number;
    },
  ): Promise<ApiResponse<PaginatedResponse<Transaction>>> {
    return api.get<PaginatedResponse<Transaction>>(
      `/transactions/post/${postId}`,
      {
        params,
      },
    );
  }

  /**
   * Get transaction by ID
   */
  async getTransactionById(
    transactionId: string,
  ): Promise<ApiResponse<{ transaction: Transaction }>> {
    return api.get<{ transaction: Transaction }>(
      `/transactions/${transactionId}`,
    );
  }

  /**
   * Upload payment proof
   */
  async uploadPaymentProof(
    transactionId: string,
    data: UploadPaymentProofRequest,
  ): Promise<ApiResponse<{ transaction: Transaction }>> {
    return api.put<{ transaction: Transaction }>(
      `/transactions/${transactionId}/payment-proof`,
      data,
      {
        showSuccessToast: false,
      },
    );
  }

  /**
   * Confirm received (buyer confirms receipt)
   */
  async confirmReceived(
    transactionId: string,
  ): Promise<ApiResponse<{ transaction: Transaction }>> {
    return api.put<{ transaction: Transaction }>(
      `/transactions/${transactionId}/confirm`,
      {},
      {
        showSuccessToast: true,
      },
    );
  }

  /**
   * Dispute transaction
   */
  async disputeTransaction(
    transactionId: string,
    data: DisputeTransactionRequest,
  ): Promise<ApiResponse<{ transaction: Transaction }>> {
    return api.put<{ transaction: Transaction }>(
      `/transactions/${transactionId}/dispute`,
      data,
      {
        showSuccessToast: true,
      },
    );
  }
}

export const transactionService = new TransactionService();
export default transactionService;
