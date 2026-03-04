import { ApiResponse } from '@config/api';
import { Banner } from '@types';
import api from './api';

/**
 * Content Service
 * Handles content-related API calls
 */
class ContentService {
  async getBanners(): Promise<ApiResponse<{ banners: Banner[] }>> {
    return api.get<{ banners: Banner[] }>('/content/banners');
  }
}

export const contentService = new ContentService();
export default contentService;
