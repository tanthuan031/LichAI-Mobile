/**
 * PassVe Types
 * Type definitions for the PassVe app
 */

// User Types
export interface BankAccount {
  bank_name: string;
  account_number: string;
  account_holder: string;
}

export interface User {
  _id: string;
  phone: string;
  full_name?: string;
  avatar?: string;
  role: 'user' | 'admin' | null;
  email?: string;
  token?: string;
  rating_score: number;
  subscription_tier?: 'free' | 'gold' | 'platinum';
  subscription_expires_at?: string;
  wallet_balance?: number;
  bank_account?: BankAccount;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Post Types
export type PostCategory =
  | 'bus_ticket'
  | 'concert_ticket'
  | 'game_account'
  | 'others';

export type PostStatus = 'active' | 'pending_transaction' | 'sold' | 'hidden';

export interface Post {
  _id: string;
  seller_id: string | User;
  category: PostCategory;
  title: string;
  content: string;
  price: number; // Giá pass (giá bán lại)
  original_price?: number; // Giá gốc
  images: string[];
  status: PostStatus;
  // Thông tin chuyến đi
  travel_date?: string;
  travel_time?: string;
  // Địa điểm đi
  from_ward?: string;
  from_district?: string;
  from_province?: string;
  from_country?: string;
  // Địa điểm đến
  to_ward?: string;
  to_district?: string;
  to_province?: string;
  to_country?: string;
  // Ghi chú thêm
  notes?: string;
  isBoosted?: boolean; // Post đang được boost
  isNew?: boolean; // Post mới đăng (trong 24h)
  createdAt: string;
  updatedAt: string;
}

// Transaction Types
export type TransactionType = 'PASSVE_MEDIATED' | 'DIRECT_P2P';
export type PaymentMethod = 'BANK_TRANSFER' | 'WALLET';

export type TransactionStatus =
  | 'WAITING_PAYMENT'
  | 'VERIFYING'
  | 'ESCROW_HOLDING'
  | 'CHECKING'
  | 'COMPLETED'
  | 'SUCCESS'
  | 'DISPUTED'
  | 'DIRECT_EXCHANGE';

export interface BuyerInfo {
  phone: string;
  email?: string;
}

export interface Transaction {
  _id: string;
  post_id: string | Post;
  buyer_id: User;
  seller_id: User;
  transaction_type: TransactionType;
  payment_method: PaymentMethod;
  total_amount: number;
  admin_fee: number;
  payment_proof?: string;
  buyer_info?: BuyerInfo;
  status: TransactionStatus;
  dispute_reason?: string;
  transaction_code?: string;
  createdAt: string;
  updatedAt: string;
}

// Message Types
export type MessageType = 'text' | 'image' | 'file' | 'ticket_info';

export interface Message {
  _id: string;
  transaction_id: string | Transaction;
  sender_id: string | User;
  receiver_id: string | User;
  content: string;
  message_type: MessageType;
  image_url?: string;
  file_url?: string;
  is_read: boolean;
  read_at?: string;
  firebase_message_id?: string;
  createdAt: string;
  updatedAt: string;
}

// Auth Types
export interface LoginRequest {
  phone: string;
  password: string;
}

export interface RegisterRequest {
  phone: string;
  password: string;
  full_name?: string;
  email?: string;
  confirmPassword?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Post Request Types
export interface CreatePostRequest {
  category: PostCategory;
  title: string;
  content: string;
  price: number;
  images: string[];
  original_price?: number;
  travel_date?: string;
  travel_time?: string;
  from_ward?: string;
  from_district?: string;
  from_province?: string;
  from_country?: string;
  to_ward?: string;
  to_district?: string;
  to_province?: string;
  to_country?: string;
  notes?: string;
}

export interface UpdatePostRequest {
  category?: PostCategory;
  title?: string;
  content?: string;
  price?: number;
  images?: string[];
  status?: PostStatus;
  original_price?: number;
  travel_date?: string;
  travel_time?: string;
  from_ward?: string;
  from_district?: string;
  from_province?: string;
  from_country?: string;
  to_ward?: string;
  to_district?: string;
  to_province?: string;
  to_country?: string;
  notes?: string;
}

// Transaction Request Types
export interface CreateTransactionRequest {
  post_id: string;
  transaction_type?: TransactionType;
  payment_method?: PaymentMethod;
  buyer_info: BuyerInfo;
}

export interface UploadPaymentProofRequest {
  payment_proof: string;
}

export interface DisputeTransactionRequest {
  dispute_reason: string;
}

// Message Request Types
export interface SendMessageRequest {
  content: string;
  message_type?: MessageType;
  image_url?: string;
  file_url?: string;
}

// Update User Request
export interface UpdateUserRequest {
  full_name?: string;
  avatar?: string;
  bank_account?: BankAccount;
}

// Pagination Types
export interface PaginationParams {
  page?: number;
  limit?: number;
  totalPage?: number;
  total?: number;
}

export interface PaginatedResponse<T> {
  [key: string]: T[] | PaginationParams;
  pagination: PaginationParams;
}

// Content Types
export interface Banner {
  _id: string;
  type: 'BANNER';
  title: string;
  description: string;
  images: string[];
  links: {
    url: string;
    label: string;
  }[];
  metadata: {
    subtitle: string;
  };
  status: 'ACTIVE' | 'INACTIVE' | 'DRAFT';
  priority: number;
  startDate: string;
  endDate: string;
  createdBy: string | User;
  createdAt: string;
  updatedAt: string;
}
export * from './calendar';
export * from './tarot';
export * from './ai-features';
export * from './subscription';
