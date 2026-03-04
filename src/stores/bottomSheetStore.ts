import { create } from 'zustand';
import type React from 'react';

/**
 * Content configuration cho mỗi bottom sheet
 */
export interface BottomSheetContent {
  id: string;
  renderContent: () => React.ReactNode;
  title?: string;
  showCloseButton?: boolean;
  maxHeight?: number | string;
}

interface BottomSheetStore {
  /** Map lưu trữ tất cả bottom sheet contents đã đăng ký */
  sheets: Map<string, BottomSheetContent>;

  /** Callback để đóng bottom sheet hiện tại (được set từ BottomSheetScreen) */
  closeCallback: (() => void) | null;

  /** Đăng ký hoặc cập nhật một bottom sheet */
  registerSheet: (
    id: string,
    renderContent: () => React.ReactNode,
    title?: string,
    showCloseButton?: boolean,
    maxHeight?: number | string,
  ) => void;

  /** Lấy thông tin của một bottom sheet theo ID */
  getSheet: (id: string) => BottomSheetContent | undefined;

  /** Xóa một bottom sheet khỏi registry */
  removeSheet: (id: string) => void;

  /** Xóa tất cả bottom sheets và reset store */
  clearAll: () => void;

  /** Set callback để đóng bottom sheet (được gọi từ BottomSheetScreen) */
  setCloseCallback: (callback: (() => void) | null) => void;
}

/**
 * Zustand store để quản lý bottom sheet system
 *
 * - Lưu trữ tất cả bottom sheet contents đã đăng ký
 * - Quản lý callback để đóng bottom sheet từ bất kỳ đâu
 * - Tự động cleanup khi component unmount
 */
export const useBottomSheetStore = create<BottomSheetStore>((set, get) => ({
  sheets: new Map(),
  closeCallback: null,

  registerSheet: (
    id,
    renderContent,
    title,
    showCloseButton = true,
    maxHeight,
  ) => {
    set(state => {
      const newSheets = new Map(state.sheets);
      newSheets.set(id, {
        id,
        renderContent,
        title,
        showCloseButton,
        maxHeight,
      });
      return { sheets: newSheets };
    });
  },

  getSheet: id => get().sheets.get(id),

  removeSheet: id => {
    set(state => {
      const newSheets = new Map(state.sheets);
      newSheets.delete(id);
      return { sheets: newSheets };
    });
  },

  clearAll: () => {
    set({ sheets: new Map(), closeCallback: null });
  },

  setCloseCallback: callback => {
    set({ closeCallback: callback });
  },
}));
