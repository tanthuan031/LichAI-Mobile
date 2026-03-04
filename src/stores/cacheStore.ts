import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Cache Store
 * Quản lý cache cho các API calls theo ngày và user
 */

interface CacheItem<T> {
  data: T;
  /**
   * Cache strategy:
   * - If `expiresAt` is set: TTL-based cache
   * - Else: same-day cache (YYYY-MM-DD)
   */
  date?: string; // Format: YYYY-MM-DD (used for same-day cache)
  userId: string | null;
  timestamp: number; // Unix timestamp để có thể thêm TTL sau này
  expiresAt?: number; // Unix timestamp (ms) for TTL cache
}

interface CacheState {
  // Cache storage: key -> CacheItem
  cache: Record<string, CacheItem<any>>;

  /**
   * Lấy cache item
   * @param key Cache key
   * @param userId User ID hiện tại
   * @returns Cache item nếu còn valid, null nếu không
   */
  getCache: <T>(key: string, userId: string | null) => CacheItem<T> | null;

  /**
   * Lưu cache item
   * @param key Cache key
   * @param data Data cần cache
   * @param userId User ID hiện tại
   * @param options TTL options (optional)
   */
  setCache: <T>(
    key: string,
    data: T,
    userId: string | null,
    options?: { ttlMs?: number },
  ) => void;

  /**
   * Xóa cache item
   * @param key Cache key
   */
  removeCache: (key: string) => void;

  /**
   * Xóa tất cả cache của user
   * @param userId User ID
   */
  clearUserCache: (userId: string | null) => void;

  /**
   * Xóa tất cả cache
   */
  clearAllCache: () => void;
}

/**
 * Lấy ngày hiện tại dạng YYYY-MM-DD
 */
function getTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Kiểm tra xem cache item còn valid không (cùng ngày và cùng user)
 */
function isCacheValid<T>(
  item: CacheItem<T> | null,
  currentDate: string,
  currentUserId: string | null,
): boolean {
  if (!item) return false;
  if (item.userId !== currentUserId) return false;

  // TTL cache
  if (typeof item.expiresAt === 'number') {
    return Date.now() < item.expiresAt;
  }

  // Same-day cache
  return item.date === currentDate;
}

export const useCacheStore = create<CacheState>()(
  persist(
    set => ({
      cache: {},

      getCache: <T>(key: string, userId: string | null) => {
        const state = useCacheStore.getState();
        const item = state.cache[key] as CacheItem<T> | undefined;
        const today = getTodayDate();

        if (item && isCacheValid(item, today, userId)) {
          return item;
        }

        // Nếu cache không valid, xóa nó
        if (item) {
          const newCache = { ...state.cache };
          delete newCache[key];
          set({ cache: newCache });
        }

        return null;
      },

      setCache: <T>(
        key: string,
        data: T,
        userId: string | null,
        options?: { ttlMs?: number },
      ) => {
        const state = useCacheStore.getState();
        const today = getTodayDate();
        const ttlMs = options?.ttlMs;

        const cacheItem: CacheItem<T> = {
          data,
          date: ttlMs ? undefined : today,
          userId,
          timestamp: Date.now(),
          expiresAt: ttlMs ? Date.now() + ttlMs : undefined,
        };

        set({
          cache: {
            ...state.cache,
            [key]: cacheItem,
          },
        });
      },

      removeCache: (key: string) => {
        const state = useCacheStore.getState();
        const newCache = { ...state.cache };
        delete newCache[key];
        set({ cache: newCache });
      },

      clearUserCache: (userId: string | null) => {
        const state = useCacheStore.getState();
        const newCache: Record<string, CacheItem<any>> = {};

        Object.entries(state.cache).forEach(([key, item]) => {
          if (item.userId !== userId) {
            newCache[key] = item;
          }
        });

        set({ cache: newCache });
      },

      clearAllCache: () => {
        set({ cache: {} });
      },
    }),
    {
      name: 'cache-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        cache: state.cache,
      }),
    },
  ),
);
