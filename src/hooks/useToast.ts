import { useUIStore, ToastType } from '@stores/uiStore';

/**
 * Custom hook for showing toast notifications
 * 
 * @example
 * const { showToast } = useToast();
 * 
 * showToast('Thành công!', 'success');
 * showToast('Có lỗi xảy ra', 'error');
 * showToast('Cảnh báo', 'warning');
 * showToast('Thông tin', 'info');
 */
export const useToast = () => {
  const showToast = useUIStore(state => state.showToast);
  const hideToast = useUIStore(state => state.hideToast);
  const clearToasts = useUIStore(state => state.clearToasts);

  return {
    showToast: (message: string, type?: ToastType, duration?: number) =>
      showToast(message, type, duration),
    showSuccess: (message: string, duration?: number) =>
      showToast(message, 'success', duration),
    showError: (message: string, duration?: number) =>
      showToast(message, 'error', duration),
    showWarning: (message: string, duration?: number) =>
      showToast(message, 'warning', duration),
    showInfo: (message: string, duration?: number) =>
      showToast(message, 'info', duration),
    hideToast,
    clearToasts,
  };
};

export default useToast;

