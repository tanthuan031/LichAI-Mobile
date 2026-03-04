import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast, useTranslation } from './index';
import { useCacheStore } from '@stores/cacheStore';
import { useAppStore } from '@stores/appStore';

export interface ObjectOptions<T> {
  /**
   * Hàm fetch data, trả về response có cấu trúc:
   * { data: T } hoặc { data: { [dataKey]: T } }
   */
  fetchData: () => Promise<any>;

  /**
   * Tên key chứa data trong response.data (tùy chọn)
   * - Nếu không truyền: dùng trực tiếp response.data làm object
   * - Nếu truyền: ưu tiên response.data[dataKey], fallback về response.data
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
   * - Format: 'dailyBriefing', 'calendarInfo', etc.
   */
  cacheKey?: string;

  /**
   * Bỏ qua cache và force refresh (mặc định: false)
   * - Dùng khi user pull to refresh hoặc muốn force reload
   */
  skipCache?: boolean;

  /**
   * TTL cho cache (ms). Nếu có, cache sẽ giữ theo TTL thay vì chỉ trong ngày.
   * - Ví dụ: cacheTtlMs = 1000 * 60 * 60 * 24 * 30 (30 ngày)
   */
  cacheTtlMs?: number;
}

export interface UseObjectReturn<T> {
  /** Data đã load */
  data: T | null;

  /** Đang loading */
  loading: boolean;

  /** Error nếu có */
  error: Error | null;

  /** Hàm refresh (load lại data với loading state) */
  refresh: () => void;

  /** Hàm reload nhưng không show loading (dùng cho background refresh) */
  reload: () => void;

  /** Set data manually (dùng khi cần update local) */
  setData: React.Dispatch<React.SetStateAction<T | null>>;
}

/**
 * Hook generic để fetch 1 object (không phụ thuộc ID)
 * Phù hợp cho các API kiểu cấu hình / me / admin-bank-account...
 *
 * @example
 * const { data: bank, loading } = useObject<BankAccount>({
 *   fetchData: () => walletService.getAdminBankAccount(),
 * });
 */
export function useObject<T = any>(
  options: ObjectOptions<T>,
): UseObjectReturn<T> {
  const {
    fetchData,
    dataKey,
    autoLoad = true,
    dependencies = [],
    onSuccess,
    onError,
    cacheKey,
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

  const isLoadingRef = useRef(false);
  const isInitialLoadRef = useRef(true);

  const loadData = useCallback(
    async (showLoading: boolean = true, forceRefresh: boolean = false) => {
      if (isLoadingRef.current) return;

      // CHỈ cache khi có cacheKey được config trong screen
      // Mặc định: KHÔNG cache, gọi API mỗi lần
      if (cacheKey && !skipCache && !forceRefresh) {
        const cachedItem = getCache<T>(cacheKey, userId);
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
        if (showLoading) setLoading(true);
        setError(null);

        const response = await fetchData();

        // Handle both null and undefined cases
        if (response?.data !== undefined) {
          const responseData = response.data;

          const fetchedData =
            dataKey && responseData && typeof responseData === 'object'
              ? // Ưu tiên lấy theo key, nếu không có key thì fallback về object
                // Check explicitly for undefined, not null (null is a valid value)
                responseData[dataKey] !== undefined
                  ? responseData[dataKey]
                  : responseData
              : responseData;

          setData(fetchedData as T);

          // CHỈ lưu cache nếu có cacheKey được config và data không null
          // Nếu không có cacheKey: không lưu cache, gọi API bình thường
          if (cacheKey && fetchedData !== null) {
            setCache(cacheKey, fetchedData, userId, { ttlMs: cacheTtlMs });
          }

          if (onSuccess) {
            onSuccess(fetchedData as T);
          }
        }
      } catch (err: any) {
        const errorObj =
          err instanceof Error
            ? err
            : new Error(err?.message || t('common.error'));
        setError(errorObj);
        showError(errorObj.message);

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
      dataKey,
      showError,
      t,
      onSuccess,
      onError,
      cacheKey,
      skipCache,
      getCache,
      setCache,
      userId,
      cacheTtlMs,
    ],
  );

  // Auto load khi mount
  useEffect(() => {
    if (autoLoad && isInitialLoadRef.current) {
      loadData(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reload khi dependencies thay đổi (sau lần load đầu)
  useEffect(() => {
    if (!isInitialLoadRef.current && dependencies.length > 0) {
      setData(null);
      setError(null);
      isLoadingRef.current = false;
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
