import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
} from 'axios';
import type { ApiResponse, ApiError, RequestConfig } from '@config/api';
import { useUIStore } from '@stores/uiStore';
import { useAppStore } from '@stores/appStore';
import { API_CONFIG } from '@config/api';

/**
 * Format errors array thành một message duy nhất
 * Hỗ trợ cả string[] và object[] với format { field, message }
 */
function formatErrorsToMessage(errors: any[]): string {
  if (!errors || errors.length === 0) {
    return '';
  }

  return errors
    .map(error => {
      // Nếu là object có field và message
      if (typeof error === 'object' && error !== null) {
        return error.message || error.field || JSON.stringify(error);
      }
      // Nếu là string
      return String(error);
    })
    .filter(msg => msg.trim().length > 0)
    .join('. ');
}

/**
 * API Service
 * Axios instance with interceptors and helper methods
 */

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  headers: API_CONFIG.headers,
});

// Request interceptor
apiClient.interceptors.request.use(
  config => {
    // Add auth token if available
    const token = useAppStore.getState().user?.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  },
);

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse<any>) => {
    // Backend returns: { status, message, data }
    // Transform to match our format
    const backendData = response.data;
    const transformedResponse: ApiResponse = {
      status: backendData?.status || response.status,
      message: backendData?.message || '',
      data: backendData?.data ?? null,
      errors: backendData?.errors || [],
    };
    return { ...response, data: transformedResponse };
  },
  (error: AxiosError) => {
    // Handle error response
    const status = error.response?.status as number | undefined;
    const errorData = error.response?.data as any;

    // Nếu backend trả 401 => clear user để AppNavigator chuyển về AuthStack (Login)
    if (status === 401) {
      const { user, clearUser } = useAppStore.getState();
      if (user) {
        clearUser();
      }
    }

    // Xử lý errors array từ backend
    const errorsArray = errorData?.errors || [];
    let errorMessage =
      errorData?.message || error.message || 'An error occurred';

    // Nếu có errors array, format và nối vào message
    if (Array.isArray(errorsArray) && errorsArray.length > 0) {
      const formattedErrors = formatErrorsToMessage(errorsArray);
      if (formattedErrors) {
        // Nếu đã có message từ backend, nối errors vào
        // Nếu không có message, dùng errors làm message chính
        errorMessage = errorData?.message
          ? `${errorData.message}. ${formattedErrors}`
          : formattedErrors;
      }
    }

    const apiError: ApiError = {
      message: errorMessage,
      errors: errorsArray,
      status,
    };
    return Promise.reject(apiError);
  },
);

/**
 * API Service Class
 */
class ApiService {
  /**
   * GET request
   */
  async get<T = any>(
    url: string,
    config?: RequestConfig,
  ): Promise<ApiResponse<T>> {
    const {
      showLoading = false,
      showErrorToast = false,
      ...axiosConfig
    } = config || {};

    if (showLoading) {
      useUIStore.getState().showLoading();
    }

    try {
      const response = await apiClient.get<ApiResponse<T>>(
        url,
        axiosConfig as AxiosRequestConfig,
      );
      return response.data;
    } catch (error) {
      const apiError = error as ApiError;
      if (showErrorToast) {
        useUIStore.getState().showToast(apiError.message, 'error');
      }
      throw apiError;
    } finally {
      if (showLoading) {
        useUIStore.getState().hideLoading();
      }
    }
  }

  /**
   * POST request
   */
  async post<T = any>(
    url: string,
    data?: any,
    config?: RequestConfig,
  ): Promise<ApiResponse<T>> {
    const {
      showLoading = false,
      showErrorToast = false,
      showSuccessToast = false,
      ...axiosConfig
    } = config || {};

    if (showLoading) {
      useUIStore.getState().showLoading();
    }

    try {
      const response = await apiClient.post<ApiResponse<T>>(
        url,
        data,
        axiosConfig as AxiosRequestConfig,
      );

      if (showSuccessToast && response.data.message) {
        useUIStore.getState().showToast(response.data.message, 'success');
      }

      return response.data;
    } catch (error) {
      const apiError = error as ApiError;
      if (showErrorToast) {
        useUIStore.getState().showToast(apiError.message, 'error');
      }
      throw apiError;
    } finally {
      if (showLoading) {
        useUIStore.getState().hideLoading();
      }
    }
  }

  /**
   * PUT request
   */
  async put<T = any>(
    url: string,
    data?: any,
    config?: RequestConfig,
  ): Promise<ApiResponse<T>> {
    const {
      showLoading = false,
      showErrorToast = false,
      showSuccessToast = false,
      ...axiosConfig
    } = config || {};

    if (showLoading) {
      useUIStore.getState().showLoading();
    }

    try {
      const response = await apiClient.put<ApiResponse<T>>(
        url,
        data,
        axiosConfig as AxiosRequestConfig,
      );

      if (showSuccessToast && response.data.message) {
        useUIStore.getState().showToast(response.data.message, 'success');
      }

      return response.data;
    } catch (error) {
      const apiError = error as ApiError;
      if (showErrorToast) {
        useUIStore.getState().showToast(apiError.message, 'error');
      }
      throw apiError;
    } finally {
      if (showLoading) {
        useUIStore.getState().hideLoading();
      }
    }
  }

  /**
   * DELETE request
   */
  async delete<T = any>(
    url: string,
    config?: RequestConfig,
  ): Promise<ApiResponse<T>> {
    const {
      showLoading = false,
      showErrorToast = false,
      showSuccessToast = false,
      ...axiosConfig
    } = config || {};

    if (showLoading) {
      useUIStore.getState().showLoading();
    }

    try {
      const response = await apiClient.delete<ApiResponse<T>>(
        url,
        axiosConfig as AxiosRequestConfig,
      );

      if (showSuccessToast && response.data.message) {
        useUIStore.getState().showToast(response.data.message, 'success');
      }

      return response.data;
    } catch (error) {
      const apiError = error as ApiError;
      if (showErrorToast) {
        useUIStore.getState().showToast(apiError.message, 'error');
      }
      throw apiError;
    } finally {
      if (showLoading) {
        useUIStore.getState().hideLoading();
      }
    }
  }

  /**
   * PATCH request
   */
  async patch<T = any>(
    url: string,
    data?: any,
    config?: RequestConfig,
  ): Promise<ApiResponse<T>> {
    const {
      showLoading = false,
      showErrorToast = false,
      showSuccessToast = false,
      ...axiosConfig
    } = config || {};

    if (showLoading) {
      useUIStore.getState().showLoading();
    }

    try {
      const response = await apiClient.patch<ApiResponse<T>>(
        url,
        data,
        axiosConfig as AxiosRequestConfig,
      );

      if (showSuccessToast && response.data.message) {
        useUIStore.getState().showToast(response.data.message, 'success');
      }

      return response.data;
    } catch (error) {
      const apiError = error as ApiError;
      if (showErrorToast) {
        useUIStore.getState().showToast(apiError.message, 'error');
      }
      throw apiError;
    } finally {
      if (showLoading) {
        useUIStore.getState().hideLoading();
      }
    }
  }

  /**
   * Set base URL
   */
  setBaseURL(url: string) {
    apiClient.defaults.baseURL = url;
  }

  /**
   * Set default headers
   */
  setDefaultHeader(key: string, value: string) {
    apiClient.defaults.headers.common[key] = value;
  }

  /**
   * Remove default header
   */
  removeDefaultHeader(key: string) {
    delete apiClient.defaults.headers.common[key];
  }

  /**
   * Set auth token
   */
  setAuthToken(token: string | null) {
    if (token) {
      apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      delete apiClient.defaults.headers.common.Authorization;
    }
  }
}

// Export singleton instance
export const api = new ApiService();

// Export axios instance for advanced usage
export { apiClient };

export default api;
