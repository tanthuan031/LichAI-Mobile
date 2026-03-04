import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast, useTranslation } from './index';
import { useCacheStore } from '@stores/cacheStore';
import { useAppStore } from '@stores/appStore';

export interface GetByIdOptions<T> {
  /**
   * Hàm fetch data by ID, nhận id và trả về response có cấu trúc:
   * { data: { [dataKey]: T } }
   */
  fetchData: (id: string) => Promise<any>;

  /**
   * ID của resource cần fetch
   */
  id: string;

  /**
   * Tên key chứa data trong response.data (mặc định: 'post', 'transaction', 'user', etc.)
   */
  dataKey?: string;

  /**
   * Tự động load khi mount (mặc định: true)
   */
  autoLoad?: boolean;

  /**
   * Dependencies để reload data khi thay đổi
   */
  dependencies?: any[];

  /**
   * Callback khi load thành công
   */
  onSuccess?: (data: T) => void;

  /**
   * Callback khi load thất bại
   */
  onError?: (error: any) => void;

  /**
   * Cache key để lưu cache (tùy chọn)
   * - Nếu có: sẽ kiểm tra cache trước khi gọi API
   * - Cache sẽ tự động expire sau 1 ngày
   * - Format: 'post_{id}', 'transaction_{id}', etc.
   * - Nếu không truyền, sẽ tự động tạo từ cacheKeyPrefix và id
   */
  cacheKey?: string;

  /**
   * Prefix cho cache key (tùy chọn)
   * - Dùng khi muốn tự động tạo cache key từ prefix + id
   * - Ví dụ: cacheKeyPrefix='post' -> cacheKey='post_123'
   */
  cacheKeyPrefix?: string;

  /**
   * Bỏ qua cache và force refresh (mặc định: false)
   * - Dùng khi user pull to refresh hoặc muốn force reload
   */
  skipCache?: boolean;

  /**
   * TTL cho cache (ms). Nếu có, cache sẽ giữ theo TTL thay vì chỉ trong ngày.
   */
  cacheTtlMs?: number;
}

export interface UseGetByIdReturn<T> {
  /** Data đã load */
  data: T | null;

  /** Đang loading */
  loading: boolean;

  /** Error nếu có */
  error: Error | null;

  /** Hàm refresh (load lại data) */
  refresh: () => void;

  /** Hàm reload data (alias của refresh) */
  reload: () => void;

  /** Set data manually (dùng khi cần update local) */
  setData: React.Dispatch<React.SetStateAction<T | null>>;
}

/**
 * Custom hook để quản lý việc fetch data by ID
 * Tự động xử lý loading, error handling, và refresh
 *
 * @example
 * // Basic usage
 * const { data: post, loading, refresh } = useGetById({
 *   fetchData: (id) => postService.getPostById(id),
 *   id: postId,
 *   dataKey: 'post',
 * });
 *
 * @example
 * // With callbacks
 * const { data: transaction, loading, reload } = useGetById({
 *   fetchData: transactionService.getTransactionById,
 *   id: transactionId,
 *   dataKey: 'transaction',
 *   onSuccess: (data) => console.log('Loaded:', data),
 *   onError: (error) => console.error('Error:', error),
 * });
 *
 * @example
 * // With dependencies (reload when category changes)
 * const { data: post, loading } = useGetById({
 *   fetchData: postService.getPostById,
 *   id: postId,
 *   dataKey: 'post',
 *   dependencies: [categoryFilter],
 * });
 */
export function useGetById<T = any>(
  options: GetByIdOptions<T>,
): UseGetByIdReturn<T> {
  const {
    fetchData,
    id,
    dataKey = 'data',
    autoLoad = true,
    dependencies = [],
    onSuccess,
    onError,
    cacheKey,
    cacheKeyPrefix,
    skipCache = false,
    cacheTtlMs,
  } = options;

  const { showError } = useToast();
  const { t } = useTranslation();
  const getCache = useCacheStore(state => state.getCache);
  const setCache = useCacheStore(state => state.setCache);
  const user = useAppStore(state => state.user);
  const userId = user?._id || null;

  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Ref để tránh gọi API đồng thời
  const isLoadingRef = useRef(false);
  const isInitialLoadRef = useRef(true);

  // Tạo cache key từ prefix hoặc dùng cacheKey trực tiếp
  const finalCacheKey =
    cacheKey || (cacheKeyPrefix && id ? `${cacheKeyPrefix}_${id}` : undefined);

  const loadData = useCallback(
    async (showLoading: boolean = true, forceRefresh: boolean = false) => {
      // Ngăn chặn gọi API đồng thời
      if (isLoadingRef.current) {
        return;
      }

      // Validate ID
      if (!id) {
        return;
      }

      // CHỈ cache khi có cacheKey hoặc cacheKeyPrefix được config trong screen
      // Mặc định: KHÔNG cache, gọi API mỗi lần
      if (finalCacheKey && !skipCache && !forceRefresh) {
        const cachedItem = getCache<T>(finalCacheKey, userId);
        if (cachedItem) {
          setData(cachedItem.data);
          if (onSuccess) {
            onSuccess(cachedItem.data);
          }
          return; // Dùng cache, không gọi API
        }
      }

      // Gọi API (mặc định hoặc khi không có cache/force refresh)
      try {
        isLoadingRef.current = true;

        if (showLoading) {
          setLoading(true);
        }
        setError(null);

        const response = await fetchData(id);

        if (response?.data) {
          const responseData = response.data;

          // Lấy data từ response
          const fetchedData = responseData[dataKey] || responseData;

          // Update state
          setData(fetchedData);

          // CHỈ lưu cache nếu có cacheKey hoặc cacheKeyPrefix được config
          // Nếu không có: không lưu cache, gọi API bình thường
          if (finalCacheKey) {
            setCache(finalCacheKey, fetchedData, userId, { ttlMs: cacheTtlMs });
          }

          // Call success callback
          if (onSuccess) {
            onSuccess(fetchedData);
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
    [
      fetchData,
      id,
      dataKey,
      showError,
      t,
      onSuccess,
      onError,
      finalCacheKey,
      skipCache,
      getCache,
      setCache,
      userId,
      cacheTtlMs,
    ],
  );

  // Auto load khi mount
  useEffect(() => {
    if (autoLoad && isInitialLoadRef.current && id) {
      loadData(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reload khi ID thay đổi
  useEffect(() => {
    if (!isInitialLoadRef.current && id) {
      setData(null);
      setError(null);
      isLoadingRef.current = false; // Reset loading flag
      loadData(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Reload khi dependencies thay đổi (chỉ khi đã load lần đầu)
  useEffect(() => {
    if (!isInitialLoadRef.current && dependencies.length > 0 && id) {
      setData(null);
      setError(null);
      isLoadingRef.current = false; // Reset loading flag
      loadData(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);

  const refresh = useCallback(() => {
    setError(null);
    loadData(true, true); // Force refresh, bỏ qua cache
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
