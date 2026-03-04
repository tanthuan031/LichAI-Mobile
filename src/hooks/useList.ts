import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast, useTranslation } from './index';

export interface ListOptions {
  /**
   * Hàm fetch data, trả về response có cấu trúc:
   * { data: { [itemsKey]: T[] } }
   */
  fetchData: (params?: any) => Promise<any>;

  /**
   * Tên key chứa array items trong response.data (mặc định: 'posts' hoặc 'transactions')
   */
  itemsKey?: string;

  /**
   * Tự động load khi mount (mặc định: true)
   */
  autoLoad?: boolean;

  /**
   * Dependencies để reload data khi thay đổi
   */
  dependencies?: any[];

  /**
   * Params để truyền vào fetchData
   */
  params?: Record<string, any>;

  /**
   * Callback khi load thành công
   */
  onSuccess?: (data: any[]) => void;

  /**
   * Callback khi load thất bại
   */
  onError?: (error: any) => void;
}

export interface UseListReturn<T> {
  /** Array data hiện tại */
  data: T[];

  /** Đang loading */
  loading: boolean;

  /** Error nếu có */
  error: Error | null;

  /** Hàm refresh (load lại data) */
  refresh: () => void;

  /** Hàm reload data (alias của refresh) */
  reload: () => void;

  /** Set data manually (dùng khi cần update local) */
  setData: React.Dispatch<React.SetStateAction<T[]>>;
}

/**
 * Custom hook để quản lý việc fetch một list data không có pagination
 * Tự động xử lý loading, error handling, và refresh
 *
 * @example
 * // Basic usage
 * const { data: featuredPosts, loading, refresh } = useList({
 *   fetchData: () => postService.getFeaturedPosts({ type: 'boosted', limit: 5 }),
 *   itemsKey: 'posts',
 * });
 *
 * @example
 * // With params
 * const { data: newPosts, loading } = useList({
 *   fetchData: (params) => postService.getFeaturedPosts(params),
 *   itemsKey: 'posts',
 *   params: { type: 'new', limit: 5 },
 * });
 *
 * @example
 * // With dependencies (reload when category changes)
 * const { data: posts, loading } = useList({
 *   fetchData: () => postService.getFeaturedPosts({ category }),
 *   itemsKey: 'posts',
 *   dependencies: [category],
 * });
 */
export function useList<T = any>(options: ListOptions): UseListReturn<T> {
  const {
    fetchData,
    itemsKey = 'posts',
    autoLoad = true,
    dependencies = [],
    params = {},
    onSuccess,
    onError,
  } = options;

  const { showError } = useToast();
  const { t } = useTranslation();

  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Ref để tránh gọi API đồng thời
  const isLoadingRef = useRef(false);
  const isInitialLoadRef = useRef(true);
  // Ref để track dependencies trước đó
  const prevDependenciesRef = useRef<any[]>(dependencies);
  const prevParamsRef = useRef<any>(params);

  const loadData = useCallback(
    async (showLoadingState: boolean = true) => {
      // Ngăn chặn gọi API đồng thời
      if (isLoadingRef.current) {
        return;
      }

      try {
        isLoadingRef.current = true;

        if (showLoadingState) {
          setLoading(true);
        }
        setError(null);

        const response = await fetchData(params);

        if (response?.data) {
          const responseData = response.data;

          // Lấy array items từ response
          const items = Array.isArray(responseData[itemsKey])
            ? responseData[itemsKey]
            : responseData[itemsKey] || [];

          // Update state
          setData(items);

          // Call success callback
          if (onSuccess) {
            onSuccess(items);
          }
        }
      } catch (err: any) {
        const errorObj =
          err instanceof Error
            ? err
            : new Error(err?.message || t('common.error'));
        setError(errorObj);
        showError(errorObj.message);

        // Call error callback
        if (onError) {
          onError(err);
        }
      } finally {
        isLoadingRef.current = false;
        setLoading(false);
        isInitialLoadRef.current = false;
      }
    },
    [fetchData, itemsKey, params, showError, t, onSuccess, onError],
  );

  // Auto load khi mount
  useEffect(() => {
    if (autoLoad && isInitialLoadRef.current) {
      loadData(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reload khi dependencies thay đổi
  useEffect(() => {
    // Kiểm tra xem dependencies có thay đổi không
    const dependenciesChanged = !areDependenciesEqual(
      prevDependenciesRef.current,
      dependencies,
    );

    // Kiểm tra xem params có thay đổi không
    const paramsChanged =
      JSON.stringify(prevParamsRef.current) !== JSON.stringify(params);

    // Nếu dependencies hoặc params thay đổi và đã load lần đầu
    if ((dependenciesChanged || paramsChanged) && !isInitialLoadRef.current) {
      // Reset state
      setData([]);
      setError(null);
      isLoadingRef.current = false; // Reset loading flag
      // Reload data
      loadData(true);
    }

    // Cập nhật refs
    prevDependenciesRef.current = dependencies;
    prevParamsRef.current = params;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencies, params]);

  const refresh = useCallback(() => {
    setError(null);
    loadData(true);
  }, [loadData]);

  const reload = useCallback(() => {
    setError(null);
    loadData(false);
  }, [loadData]);

  return {
    data,
    loading,
    error,
    refresh,
    reload,
    setData,
  };
}

/**
 * So sánh dependencies để detect thay đổi
 */
function areDependenciesEqual(deps1: any[], deps2: any[]): boolean {
  if (deps1.length !== deps2.length) {
    return false;
  }
  for (let i = 0; i < deps1.length; i++) {
    if (deps1[i] !== deps2[i]) {
      return false;
    }
  }
  return true;
}
