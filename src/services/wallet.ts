import type { ApiResponse } from '@config/api';
import type { PaginatedResponse } from '@types';
import { api } from './api';

export interface Wallet {
  _id: string;
  user_id: string;
  balance: number;
  points: number;
  createdAt: string;
  updatedAt: string;
}

export interface BankAccount {
  bank_name: string;
  account_number: string;
  account_holder: string;
}

export interface WalletTransaction {
  _id: string;
  wallet_id: string;
  user_id: string;
  type: 'DEPOSIT' | 'WITHDRAW' | 'BOOST_POST' | 'REFUND_BOOST';
  amount: number;
  points: number;
  balance_before: number;
  balance_after: number;
  points_before: number;
  points_after: number;
  status: 'PENDING' | 'SUCCESS' | 'FAILED';
  description?: string;
  reference_id?: string;
  payment_proof?: string;
  admin_bank_info?: BankAccount;
  approved_by?: string;
  approved_at?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DepositRequest {
  amount: number;
  description?: string;
}

export interface ConfirmDepositRequest {
  paymentProof: string;
}

/**
 * Wallet Service
 * Handles wallet-related API calls
 */
class WalletService {
  /**
   * Get my wallet
   */
  async getMyWallet(): Promise<ApiResponse<{ wallet: Wallet }>> {
    return api.get<{ wallet: Wallet }>('/wallet/me');
  }

  /**
   * Get admin bank account (public)
   */
  async getAdminBankAccount(): Promise<ApiResponse<BankAccount>> {
    return api.get<BankAccount>('/wallet/admin-bank-account');
  }

  /**
   * Deposit money (create PENDING transaction)
   */
  async deposit(data: DepositRequest): Promise<
    ApiResponse<{
      wallet: Wallet;
      transaction: WalletTransaction;
      adminBankInfo: BankAccount;
    }>
  > {
    // Backend hiện trả về data dạng { deposit: { wallet, transaction, adminBankInfo, ... } }
    const response = await api.post<{
      wallet: Wallet;
      transaction: WalletTransaction;
      adminBankInfo: BankAccount;
    }>('/wallet/deposit', data);

    const rawData: any = response.data;
    const depositData =
      rawData && typeof rawData === 'object' && 'deposit' in rawData
        ? rawData.deposit
        : rawData;

    return {
      ...response,
      data: depositData,
    };
  }

  /**
   * Confirm deposit (upload payment proof)
   */
  async confirmDeposit(
    transactionId: string,
    data: ConfirmDepositRequest,
  ): Promise<ApiResponse<{ transaction: WalletTransaction }>> {
    return api.post<{ transaction: WalletTransaction }>(
      `/wallet/deposit/${transactionId}/confirm`,
      data,
    );
  }

  /**
   * Withdraw money
   */
  async withdraw(data: { points: number; description?: string }): Promise<
    ApiResponse<{
      wallet: Wallet;
      transaction: WalletTransaction;
    }>
  > {
    return api.post<{
      wallet: Wallet;
      transaction: WalletTransaction;
    }>('/wallet/withdraw', data);
  }

  /**
   * Get transaction history
   */
  async getTransactionHistory(params?: {
    page?: number;
    limit?: number;
    type?: 'DEPOSIT' | 'WITHDRAW' | 'BOOST_POST' | 'REFUND_BOOST';
    status?: 'PENDING' | 'SUCCESS' | 'FAILED';
  }): Promise<ApiResponse<PaginatedResponse<WalletTransaction>>> {
    return api.get<PaginatedResponse<WalletTransaction>>(
      '/wallet/transactions',
      {
        params,
      },
    );
  }
}

export const walletService = new WalletService();
export default walletService;
