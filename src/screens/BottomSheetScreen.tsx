import React, { useEffect, useCallback, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Dimensions,
  Keyboard,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useBottomSheetStore } from '@stores/bottomSheetStore';
import { useTheme } from '@hooks';
import { theme } from '@config/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

/**
 * BottomSheetScreen
 *
 * Screen modal duy nhất để hiển thị tất cả bottom sheets trong app.
 * Được đăng ký trong AppNavigator với presentation: 'transparentModal'.
 *
 * Features:
 * - Backdrop mờ phía sau, click để đóng
 * - Handle bar để swipe down (UX)
 * - Header với title và nút close
 * - Dynamic height dựa trên maxHeight config
 * - Auto cleanup callback khi unmount
 */
export const BottomSheetScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { colors, spacing, borderRadius, shadows } = useTheme();

  const insets = useSafeAreaInsets();
  const setCloseCallback = useBottomSheetStore(state => state.setCloseCallback);

  // Lấy sheetId từ route params
  const sheetId = (route.params as any)?.sheetId;

  // Lấy sheet content từ store
  const sheet = useBottomSheetStore(
    useCallback(
      state => (sheetId ? state.sheets.get(sheetId) : undefined),
      [sheetId],
    ),
  );

  /**
   * Đóng bottom sheet
   * Callback này sẽ được lưu vào store để các component con có thể gọi
   */
  const handleClose = useCallback(() => {
    // Dismiss keyboard trước khi đóng bottom sheet để tránh keyboard state stuck
    Keyboard.dismiss();

    // Delay một chút để keyboard dismiss hoàn tất
    setTimeout(() => {
      if (navigation.canGoBack()) {
        navigation.goBack();
      }
    }, 100);
  }, [navigation]);

  const handleBackdropPress = useCallback(() => {
    handleClose();
  }, [handleClose]);

  // Lưu closeCallback vào store để các component con có thể dùng
  useEffect(() => {
    setCloseCallback(handleClose);

    // Cleanup: Clear callback và dismiss keyboard khi screen unmount
    return () => {
      Keyboard.dismiss();
      setCloseCallback(null);
    };
  }, [handleClose, setCloseCallback]);

  /**
   * Tính toán chiều cao của bottom sheet
   * Memoized để tránh tính toán lại mỗi lần render
   */
  const sheetHeight = useMemo(() => {
    const availableHeight = SCREEN_HEIGHT - insets.top;
    const defaultHeight = availableHeight * 0.9;

    if (!sheet?.maxHeight) {
      return {
        height: defaultHeight,
        maxHeight: defaultHeight,
      };
    }

    const { maxHeight } = sheet;

    // String: parse percentage ('90%', '70%') hoặc 'auto'
    if (typeof maxHeight === 'string') {
      if (maxHeight === 'auto') {
        return {
          height: defaultHeight,
          maxHeight: defaultHeight,
        };
      }
      const percentage = parseFloat(maxHeight) / 100;
      const calculatedHeight = availableHeight * percentage;
      return {
        height: calculatedHeight,
        maxHeight: calculatedHeight,
      };
    }

    // Number: px value, nhưng không vượt quá 90% màn hình
    const pxHeight = Math.min(maxHeight, defaultHeight);
    return {
      height: pxHeight,
      maxHeight: pxHeight,
    };
  }, [sheet, insets.top]);

  if (!sheetId || !sheet) {
    return (
      <View style={styles.container}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={handleBackdropPress}
        />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.white,
              paddingBottom: Math.max(insets.bottom, theme.spacing.xxl),
            },
          ]}
        >
          <View style={styles.handleContainer}>
            <View
              style={[styles.handle, { backgroundColor: colors.gray300 }]}
            />
          </View>

          <Text style={[styles.errorText, { color: colors.error }]}>
            Bottom sheet not found
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container]}>
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={handleBackdropPress}
      />
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.surface,
            paddingBottom: Math.max(insets.bottom, theme.spacing.md),
            height: sheetHeight.height,
            maxHeight: sheetHeight.maxHeight,
          },
        ]}
      >
        {/* Handle Indicator */}
        <View style={styles.handleContainer}>
          <View style={[styles.handle, { backgroundColor: colors.gray300 }]} />
        </View>

        {/* Header */}
        {(sheet?.title || sheet?.showCloseButton) && (
          <View style={styles.header}>
            {sheet.title && (
              <Text style={[styles.title, { color: colors.textPrimary }]}>
                {sheet.title}
              </Text>
            )}
            {sheet.showCloseButton && (
              <TouchableOpacity
                onPress={handleClose}
                style={styles.closeButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text
                  style={[
                    styles.closeButtonText,
                    { color: colors.textSecondary },
                  ]}
                >
                  ✕
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Content */}
        <View style={styles.content}>{sheet?.renderContent()}</View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    // Đảm bảo không ảnh hưởng đến screen phía sau
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sheet: {
    borderTopLeftRadius: theme.borderRadius.xl,
    borderTopRightRadius: theme.borderRadius.xl,
    width: '100%',
  },
  handleContainer: {
    alignItems: 'center',
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.xs,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.md,
  },
  title: {
    ...theme.typography.h4,
    flex: 1,
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 24,
    lineHeight: 24,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.md,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
  },
  errorText: {
    ...theme.typography.h6,
    textAlign: 'center',
  },
});
