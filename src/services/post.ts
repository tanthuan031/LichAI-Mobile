import { api } from './api';
import type { ApiResponse, RequestConfig } from '@config/api';
import type {
  Post,
  CreatePostRequest,
  UpdatePostRequest,
  PaginatedResponse,
} from '@types';

/**
 * Post Service
 * Handles post-related API calls
 */
class PostService {
  /**
   * Get list of posts (public)
   */
  async getPosts(
    params?: {
      page?: number;
      limit?: number;
      category?: string;
      status?: string;
      search?: string;
      /** Legacy: match either from/to province by name */
      province?: string;
      /** Filter by from_province name */
      fromProvince?: string;
      /** Filter by to_province name */
      toProvince?: string;
      /** Travel date >= from (ISO date: yyyy-MM-dd) */
      travelDateFrom?: string;
      /** Travel date <= to (ISO date: yyyy-MM-dd) */
      travelDateTo?: string;
    },
    config?: RequestConfig,
  ): Promise<ApiResponse<PaginatedResponse<Post>>> {
    return api.get<PaginatedResponse<Post>>('/posts', {
      ...config,
      params,
    });
  }

  /**
   * Get post by ID (public)
   */
  async getPostById(postId: string): Promise<ApiResponse<{ post: Post }>> {
    return api.get<{ post: Post }>(`/posts/${postId}`);
  }

  /**
   * Create new post
   */
  async createPost(
    data: CreatePostRequest,
  ): Promise<ApiResponse<{ post: Post }>> {
    return api.post<{ post: Post }>('/posts', data);
  }

  /**
   * Update post
   */
  async updatePost(
    postId: string,
    data: UpdatePostRequest,
  ): Promise<ApiResponse<{ post: Post }>> {
    return api.put<{ post: Post }>(`/posts/${postId}`, data);
  }

  /**
   * Delete post
   */
  async deletePost(postId: string): Promise<ApiResponse<null>> {
    return api.delete<null>(`/posts/${postId}`);
  }

  /**
   * Get my posts
   */
  async getMyPosts(params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<ApiResponse<PaginatedResponse<Post>>> {
    return api.get<PaginatedResponse<Post>>('/posts/me/list', {
      params,
      showLoading: true,
    });
  }

  /**
   * Get featured posts (boosted/new/all)
   */
  async getFeaturedPosts(params?: {
    page?: number;
    limit?: number;
    category?: string;
    type?: 'boosted' | 'new' | 'all';
  }): Promise<ApiResponse<PaginatedResponse<Post>>> {
    return api.get<PaginatedResponse<Post>>('/posts/featured', {
      params,
    });
  }
}

export const postService = new PostService();
export default postService;
