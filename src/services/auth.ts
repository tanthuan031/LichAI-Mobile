import { api } from './api';
import type { ApiResponse } from '@config/api';
import type { LoginRequest, RegisterRequest, AuthResponse } from '@types';

/**
 * Auth Service
 * Handles authentication-related API calls
 */
class AuthService {
  /**
   * Login user
   */
  async login(data: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    return api.post<AuthResponse>('/auth/login', data, {
      showSuccessToast: false,
    });
  }

  /**
   * Register new user
   */
  async register(data: RegisterRequest): Promise<ApiResponse<AuthResponse>> {
    return api.post<AuthResponse>('/auth/register', data, {
      showSuccessToast: false,
    });
  }

  /**
   * Logout user
   */
  async logout(): Promise<ApiResponse<null>> {
    return api.post<null>(
      '/auth/logout',
      {},
      {
        showSuccessToast: false,
      },
    );
  }
}

export const authService = new AuthService();
export default authService;
