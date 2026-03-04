/**
 * API Configuration
 * Configure API base URL and settings
 */

import { API_BASE_URL, ADMINISTRATIVE_BASE_URL } from '@env';

// You can set this via environment variables or config
export const API_CONFIG = {
  baseURL: API_BASE_URL,
  administrativeBaseURL: ADMINISTRATIVE_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
};

// Update API base URL
export const updateApiBaseURL = (url: string) => {
  API_CONFIG.baseURL = url;
};

/**
 * API Types
 * Type definitions for API requests and responses
 */

export interface ApiResponse<T = any> {
  status?: number;
  message: string;
  data: T | null;
  errors?: unknown;
}

export interface ApiError {
  message: string;
  errors: string[];
  status?: number;
}

export interface RequestConfig {
  headers?: Record<string, string>;
  params?: Record<string, any>;
  timeout?: number;
  showLoading?: boolean;
  showErrorToast?: boolean;
  showSuccessToast?: boolean;
}
