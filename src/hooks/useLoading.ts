import { useUIStore } from '@stores/uiStore';

/**
 * Custom hook for managing loading state
 * 
 * @example
 * const { showLoading, hideLoading } = useLoading();
 * 
 * const handleSubmit = async () => {
 *   showLoading('Đang xử lý...');
 *   try {
 *     await apiCall();
 *   } finally {
 *     hideLoading();
 *   }
 * };
 */
export const useLoading = () => {
  const showLoading = useUIStore(state => state.showLoading);
  const hideLoading = useUIStore(state => state.hideLoading);
  const isLoading = useUIStore(state => state.isLoading);

  return {
    showLoading,
    hideLoading,
    isLoading,
  };
};

export default useLoading;

