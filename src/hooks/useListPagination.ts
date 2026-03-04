import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast, useTranslation } from './index';
import { useCacheStore } from '@stores/cacheStore';
import { useAppStore } from '@stores/appStore';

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

export interface ListPaginationOptions {
  /**
   * Hàm fetch data, nhận page và limit, trả về response có cấu trúc:
   * { data: { [itemsKey]: T[], pagination: { page, totalPage, ... } } }
   */
  fetchData: (params: { page: number; limit: number }) => Promise<any>;

  /**
   * Tên key chứa array items trong response.data (mặc định: 'posts' hoặc 'transactions')
   */
  itemsKey?: string;

  /**
   * Số items mỗi page (mặc định: 10)
   */
  limit?: number;

  /**
   * Tự động load page đầu tiên khi mount (mặc định: true)
   */
  autoLoad?: boolean;

  /**
   * Dependencies để reload data khi thay đổi
   */
  dependencies?: any[];

  /**
   * Cache key để lưu cache (tùy chọn)
   * - Nếu có: sẽ kiểm tra cache trước khi gọi API (chỉ cho page 1)
   * - Mặc định: KHÔNG cache nếu không truyền cacheKey
   */
  cacheKey?: string;

  /**
   * Bỏ qua cache và force refresh (mặc định: false)
   */
  skipCache?: boolean;

  /**
   * TTL cho cache page 1 (ms). Nếu có, cache sẽ giữ theo TTL thay vì chỉ trong ngày.
   */
  cacheTtlMs?: number;
}

export interface UseListPaginationReturn<T> {
  /** Array data hiện tại */
  data: T[];

  /** Đang refresh (pull to refresh) */
  refreshing: boolean;

  /** Đang load more */
  loadingMore: boolean;

  /** Còn data để load không */
  hasMore: boolean;

  /** Page hiện tại */
  currentPage: number;

  /** Tổng số page */
  totalPage: number;

  /** Hàm refresh (load lại từ page 1) */
  refresh: () => void;

  /** Hàm load more (load page tiếp theo) */
  loadMore: () => void;

  /** Hàm reload data (có thể dùng sau khi delete/edit) */
  reload: () => void;

  /** Set data manually (dùng khi cần update local) */
  setData: React.Dispatch<React.SetStateAction<T[]>>;
}

/**
 * Custom hook để quản lý infinite scroll cho FlatList
 * Tự động xử lý refresh, load more, và ngăn chặn gọi API không cần thiết
 *
 * @example
 * const { data, refreshing, loadingMore, hasMore, refresh, loadMore } = useListPagination({
 *   fetchData: (params) => postService.getMyPosts(params),
 *   itemsKey: 'posts',
 *   limit: 10,
 * });
 */
export function useListPagination<T = any>(
  options: ListPaginationOptions,
): UseListPaginationReturn<T> {
  const {
    fetchData,
    itemsKey = 'posts',
    limit = 10,
    autoLoad = true,
    dependencies = [],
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

  const [data, setData] = useState<T[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPage, setTotalPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Ref để tránh gọi API đồng thời
  const isLoadingRef = useRef(false);
  const isInitialLoadRef = useRef(true);
  // Ref để track dependencies trước đó
  const prevDependenciesRef = useRef<any[]>(dependencies);

  const loadData = useCallback(
    async (
      pageNum: number,
      isRefresh: boolean = false,
      isLoadMore: boolean = false,
      forceRefresh: boolean = false,
    ) => {
      // Ngăn chặn gọi API đồng thời
      if (isLoadingRef.current) {
        return;
      }

      // Kiểm tra nếu không còn data để load
      if (isLoadMore && (!hasMore || pageNum > totalPage)) {
        return;
      }

      // Kiểm tra nếu đang load page không hợp lệ
      if (pageNum < 1) {
        return;
      }

      // CHỈ cache khi có cacheKey được config trong screen (chỉ cho page 1)
      // Mặc định: KHÔNG cache, gọi API mỗi lần
      if (
        cacheKey &&
        pageNum === 1 &&
        !isLoadMore &&
        !skipCache &&
        !forceRefresh &&
        !isRefresh
      ) {
        const cachedItem = getCache<{ items: T[]; pagination: any }>(
          cacheKey,
          userId,
        );
        if (cachedItem) {
          const cachedData = cachedItem.data;
          const items = cachedData.items || [];
          const pagination = cachedData.pagination || {};
          const page = pagination.page || 1;
          const totalPageCount = pagination.totalPage || 1;

          setData(items);
          setCurrentPage(page);
          setTotalPage(totalPageCount);
          setHasMore(page < totalPageCount);
          return; // Dùng cache, không gọi API
        }
      }

      try {
        isLoadingRef.current = true;

        if (isRefresh) {
          setRefreshing(true);
        } else if (isLoadMore) {
          setLoadingMore(true);
        }

        const response = await fetchData({
          page: pageNum,
          limit,
        });

        if (response?.data) {
          const responseData = response.data;

          // Lấy array items từ response
          const items = Array.isArray(responseData[itemsKey])
            ? responseData[itemsKey]
            : responseData[itemsKey] || [];

          // Lấy pagination info
          const pagination = responseData.pagination || {};
          const page = pagination.page || pageNum;
          const totalPageCount = pagination.totalPage || 1;

          // Update state
          setCurrentPage(page);
          setTotalPage(totalPageCount);

          // Tính toán hasMore
          const newHasMore = page < totalPageCount;
          setHasMore(newHasMore);

          // Update data
          if (pageNum === 1 || isRefresh) {
            // Reset data khi load page 1 hoặc refresh
            setData(items);

            // CHỈ lưu cache nếu có cacheKey được config và là page 1
            if (cacheKey && pageNum === 1) {
              setCache(cacheKey, { items, pagination }, userId, {
                ttlMs: cacheTtlMs,
              });
            }
          } else {
            // Append data khi load more
            setData(prev => [...prev, ...items]);
          }
        }
      } catch (error: any) {
        showError(error?.message || t('common.error'));
      } finally {
        isLoadingRef.current = false;
        setRefreshing(false);
        setLoadingMore(false);
        isInitialLoadRef.current = false;
      }
    },
    [
      fetchData,
      itemsKey,
      limit,
      hasMore,
      totalPage,
      showError,
      t,
      cacheKey,
      skipCache,
      cacheTtlMs,
      getCache,
      setCache,
      userId,
    ],
  );

  // Auto load page đầu tiên khi mount
  useEffect(() => {
    if (autoLoad && isInitialLoadRef.current) {
      loadData(1, false, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tự động reload khi dependencies thay đổi
  useEffect(() => {
    // Kiểm tra xem dependencies có thay đổi không
    const dependenciesChanged = !areDependenciesEqual(
      prevDependenciesRef.current,
      dependencies,
    );

    // Nếu dependencies thay đổi và đã load lần đầu (hoặc có dependencies ngay từ đầu)
    if (dependenciesChanged && !isInitialLoadRef.current) {
      // Reset state
      setData([]);
      setCurrentPage(1);
      setTotalPage(1);
      setHasMore(true);
      isLoadingRef.current = false; // Reset loading flag
      // Reload data
      loadData(1, false, false);
    }

    // Cập nhật prevDependenciesRef
    prevDependenciesRef.current = dependencies;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);

  const refresh = useCallback(() => {
    setCurrentPage(1);
    setTotalPage(1);
    setHasMore(true);
    loadData(1, true, false, true); // Force refresh, bỏ qua cache
  }, [loadData]);

  const loadMore = useCallback(() => {
    if (!hasMore || refreshing || loadingMore || isLoadingRef.current) {
      return;
    }

    const nextPage = currentPage + 1;
    if (nextPage <= totalPage) {
      loadData(nextPage, false, true);
    }
  }, [hasMore, refreshing, loadingMore, currentPage, totalPage, loadData]);

  const reload = useCallback(() => {
    setCurrentPage(1);
    setTotalPage(1);
    setHasMore(true);
    loadData(1, false, false, true); // Force refresh, bỏ qua cache
  }, [loadData]);

  return {
    data,
    refreshing,
    loadingMore,
    hasMore,
    currentPage,
    totalPage,
    refresh,
    loadMore,
    reload,
    setData,
  };
}
