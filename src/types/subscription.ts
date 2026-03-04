export type SubscriptionTier = 'free' | 'gold' | 'platinum';

export type PaymentOrderStatus =
  | 'pending' // Đang chờ thanh toán
  | 'processing' // Admin đang xử lý
  | 'approved' // Đã duyệt
  | 'rejected'; // Từ chối

export interface SubscriptionPackage {
  _id: string;
  tier: SubscriptionTier;
  name: string;
  price: number;
  duration_days: number;
  features: string[];
  description?: string;
  is_active: boolean;
  priority: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentOrder {
  _id: string;
  /** API create order returns `id`; history/list may return `_id` */
  id?: string;
  user_id: string;
  package_tier: SubscriptionTier;
  amount: number;
  status: PaymentOrderStatus;
  payment_proof?: string;
  admin_note?: string;
  processed_by?: string;
  processed_at?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminBankAccount {
  bank_name: string;
  account_number: string;
  account_holder: string;
}

export interface CreatePaymentOrderRequest {
  package_tier: SubscriptionTier;
  amount: number;
}

export interface ConfirmPaymentRequest {
  payment_proof?: string;
}
