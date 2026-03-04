import { create } from 'zustand';

/**
 * UI Store
 * Global state for Loading and Toast
 */

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  duration?: number;
}

interface UIState {
  // Loading
  isLoading: boolean;
  loadingMessage?: string;
  showLoading: (message?: string) => void;
  hideLoading: () => void;

  // Toast
  toasts: Toast[];
  showToast: (message: string, type?: ToastType, duration?: number) => void;
  hideToast: (id: string) => void;
  clearToasts: () => void;
}

export const useUIStore = create<UIState>(set => ({
  // Loading
  isLoading: false,
  loadingMessage: undefined,
  showLoading: (message?: string) =>
    set({ isLoading: true, loadingMessage: message }),
  hideLoading: () => set({ isLoading: false, loadingMessage: undefined }),

  // Toast
  toasts: [],
  showToast: (message: string, type: ToastType = 'info', duration = 3000) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 9);
    const toast: Toast = { id, message, type, duration };

    set(state => ({
      toasts: [...state.toasts, toast],
    }));

    // Auto hide after duration
    if (duration > 0) {
      setTimeout(() => {
        set(state => ({
          toasts: state.toasts.filter(t => t.id !== id),
        }));
      }, duration);
    }

    return id;
  },
  hideToast: (id: string) =>
    set(state => ({
      toasts: state.toasts.filter(toast => toast.id !== id),
    })),
  clearToasts: () => set({ toasts: [] }),
}));
