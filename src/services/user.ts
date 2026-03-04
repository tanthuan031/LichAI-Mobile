import { api } from './api';
import type { ApiResponse } from '@config/api';
import type { User, UpdateUserRequest } from '@types';

/**
 * User Service
 * Handles user-related API calls
 */
class UserService {
  /**
   * Get current user info
   */
  async getMe(): Promise<ApiResponse<{ user: User }>> {
    return api.get<{ user: User }>('/users/me');
  }

  /**
   * Update current user info
   */
  async updateMe(data: UpdateUserRequest): Promise<ApiResponse<{ user: User }>> {
    return api.put<{ user: User }>('/users/me', data, {
      showSuccessToast: true,
    });
  }
}

export const userService = new UserService();
export default userService;

