import React, { useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@hooks';
import { theme as themeConfig } from '@config/theme';
import { useUIStore, Toast as ToastType } from '@stores/uiStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface ToastItemProps {
  toast: ToastType;
  getToastStyle: (type: ToastType['type']) => { backgroundColor: string };
  styles: ReturnType<typeof createToastStyles>;
}

/**
 * Toast Item Component
 */
const ToastItem: React.FC<ToastItemProps> = ({
  toast,
  getToastStyle,
  styles: itemStyles,
}) => {
  const hideToast = useUIStore(state => state.hideToast);
  const slideAnim = React.useRef(new Animated.Value(-100)).current;
  const opacityAnim = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start();
  }, [slideAnim, opacityAnim]);

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return '✓';
      case 'error':
        return '✕';
      case 'warning':
        return '⚠';
      case 'info':
      default:
        return 'ℹ';
    }
  };

  const handlePress = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -100,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      hideToast(toast.id);
    });
  };

  return (
    <Animated.View
      style={[
        itemStyles.toast,
        getToastStyle(toast.type),
        {
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handlePress}
        style={itemStyles.toastContent}
      >
        <Text style={itemStyles.icon}>{getIcon()}</Text>
        <Text style={itemStyles.message}>{toast.message}</Text>
        <TouchableOpacity onPress={handlePress} style={itemStyles.closeButton}>
          <Text style={itemStyles.closeIcon}>×</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
};

function createToastStyles(theme: ReturnType<typeof useTheme>) {
  return StyleSheet.create({
    container: {
      position: 'absolute',
      left: theme.spacing.md,
      right: theme.spacing.md,
      zIndex: 10000,
      alignItems: 'center',
    },
    toast: {
      width: SCREEN_WIDTH - theme.spacing.md * 2,
      borderRadius: themeConfig.borderRadius.lg,
      marginBottom: theme.spacing.sm,
      ...themeConfig.shadows.lg,
    },
    toastContent: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: theme.spacing.md,
    },
    icon: {
      fontSize: themeConfig.fontSize.xl,
      color: theme.colors.textInverse,
      marginRight: theme.spacing.sm,
      fontWeight: themeConfig.fontWeight.bold,
    },
    message: {
      ...themeConfig.typography.body,
      color: theme.colors.textInverse,
      flex: 1,
    },
    closeButton: {
      marginLeft: theme.spacing.sm,
      padding: theme.spacing.xs,
    },
    closeIcon: {
      fontSize: themeConfig.fontSize['2xl'],
      color: theme.colors.textInverse,
      fontWeight: themeConfig.fontWeight.bold,
      lineHeight: themeConfig.fontSize.xl,
    },
  });
}

/**
 * Toast Container Component
 * Renders all active toasts. Uses useTheme() so colors follow dark/light.
 */
export const Toast: React.FC = () => {
  const theme = useTheme();
  const toasts = useUIStore(state => state.toasts);
  const insets = useSafeAreaInsets();

  const styles = useMemo(() => createToastStyles(theme), [theme.colors, theme.spacing]);

  const getToastStyle = (type: ToastType['type']) => {
    switch (type) {
      case 'success':
        return { backgroundColor: theme.colors.success };
      case 'error':
        return { backgroundColor: theme.colors.error };
      case 'warning':
        return { backgroundColor: theme.colors.warning };
      case 'info':
      default:
        return { backgroundColor: theme.colors.info };
    }
  };

  if (toasts.length === 0) return null;

  return (
    <View
      style={[
        styles.container,
        {
          top: insets.top + theme.spacing.md,
        },
      ]}
      pointerEvents="box-none"
    >
      {toasts.map(toast => (
        <ToastItem
          key={toast.id}
          toast={toast}
          getToastStyle={getToastStyle}
          styles={styles}
        />
      ))}
    </View>
  );
};

export default Toast;
