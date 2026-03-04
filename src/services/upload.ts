import { api } from './api';
import type { ApiResponse, RequestConfig } from '@config/api';

/**
 * Upload Service
 * Handles file upload API calls
 */

export interface UploadFileResponse {
  url: string;
  path: string;
  filename: string;
  mimeType: string;
  size: number;
  public: boolean;
  originalName: string;
}

class UploadService {
  /**
   * Upload image file
   * @param file - File object with uri, name, type
   * @param isPublic - Whether the file should be public (default: false)
   * @param config - Optional request config
   */
  async uploadImage(
    file: {
      uri: string;
      name: string;
      type: string;
    },
    isPublic: boolean = false,
    config?: RequestConfig,
  ): Promise<ApiResponse<UploadFileResponse>> {
    const formData = new FormData();
    formData.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.type,
    } as any);
    formData.append('public', String(isPublic));

    return api.post<UploadFileResponse>('/uploads?type=image', formData, {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config?.headers,
      },
    });
  }
}

export const uploadService = new UploadService();
