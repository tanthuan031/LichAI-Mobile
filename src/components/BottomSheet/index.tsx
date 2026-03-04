import React, { useEffect, useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useBottomSheetStore } from '@stores/bottomSheetStore';

export interface BottomSheetProps {
  /** Nội dung của bottom sheet */
  children: React.ReactNode;

  /** ID duy nhất để xác định bottom sheet */
  id: string;

  /** Tiêu đề hiển thị ở header */
  title?: string;

  /** Hiển thị nút đóng (✕) ở góc phải header */
  showCloseButton?: boolean;

  /**
   * Chiều cao tối đa của bottom sheet
   * - number: chiều cao tính bằng px
   * - string: '90%', '50%', 'auto'
   * - undefined: mặc định 90% màn hình
   */
  maxHeight?: number | string;
}

/**
 * BottomSheet Component
 *
 * Component để đăng ký content cho bottom sheet.
 * Không render gì, chỉ đăng ký vào store để BottomSheetScreen hiển thị.
 *
 * @example
 * ```tsx
 * const { openBottomSheet } = useBottomSheet();
 *
 * // Đăng ký bottom sheet
 * <BottomSheet id="user-filter" title="Lọc người dùng" maxHeight="70%">
 *   <FilterForm />
 * </BottomSheet>
 *
 * // Mở bottom sheet
 * <Button onPress={() => openBottomSheet('user-filter')} />
 * ```
 */
export const BottomSheet: React.FC<BottomSheetProps> = ({
  children,
  id,
  title,
  showCloseButton = true,
  maxHeight,
}) => {
  const registerSheet = useBottomSheetStore(state => state.registerSheet);
  const removeSheet = useBottomSheetStore(state => state.removeSheet);

  // Memoize renderContent để tránh re-register không cần thiết
  const renderContent = useCallback(() => children, [children]);
  // Đăng ký hoặc cập nhật bottom sheet khi props thay đổi
  useEffect(() => {
    registerSheet(id, renderContent, title, showCloseButton, maxHeight);
  }, [id, renderContent, title, showCloseButton, maxHeight, registerSheet]);

  // Cleanup: Xóa sheet khỏi registry CHỈ khi component unmount hoặc id thay đổi
  useEffect(() => {
    return () => {
      removeSheet(id);
    };
  }, [id, removeSheet]);

  // Component này không render UI, chỉ quản lý state
  return null;
};

/**
 * Hook để mở và đóng bottom sheet
 *
 * @returns {object} Object chứa hai functions:
 * - `openBottomSheet(id)`: Mở bottom sheet với ID đã đăng ký
 * - `closeBottomSheet()`: Đóng bottom sheet hiện tại
 *
 * @example
 * ```tsx
 * const { openBottomSheet, closeBottomSheet } = useBottomSheet();
 *
 * // Mở bottom sheet
 * const handleOpenFilter = () => {
 *   openBottomSheet('filter-sheet');
 * };
 *
 * // Đóng bottom sheet
 * const handleApplyFilter = () => {
 *   // ... apply filter logic
 *   closeBottomSheet();
 * };
 * ```
 */
export const useBottomSheet = () => {
  const navigation = useNavigation();
  const closeCallback = useBottomSheetStore(state => state.closeCallback);

  /**
   * Mở bottom sheet với ID đã đăng ký
   * @param id - ID của bottom sheet (phải đã đăng ký qua <BottomSheet>)
   */
  const openBottomSheet = useCallback(
    (id: string) => {
      // Dùng push thay vì navigate để có thể mở lồng nhau (nested)
      // Mỗi bottom sheet sẽ là một screen mới trên stack
      (navigation as any).push('BottomSheetScreen', { sheetId: id });
    },
    [navigation],
  );

  /**
   * Đóng bottom sheet hiện tại
   * Dùng callback từ BottomSheetScreen để đảm bảo đóng đúng screen
   */
  const closeBottomSheet = useCallback(() => {
    if (closeCallback) {
      // Dùng callback từ BottomSheetScreen (đảm bảo đóng đúng)
      closeCallback();
    } else {
      // Fallback: navigation.goBack() (trường hợp closeCallback chưa được set)
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }
  }, [closeCallback, navigation]);

  return {
    openBottomSheet,
    closeBottomSheet,
  };
};

export default BottomSheet;
