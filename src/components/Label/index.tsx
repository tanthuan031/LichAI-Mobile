import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import type { LucideIcon } from 'lucide-react-native';
import { useTheme } from '@hooks';
import { Icon } from '@components';

export type LabelColor =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'muted';

export type LabelSize = 'sm' | 'md' | 'lg';

export interface LabelProps {
  title?: string;
  subtitle?: string;
  /**
   * Icon component từ lucide-react-native
   * Ví dụ:
   *   import { Wallet } from 'lucide-react-native';
   *   <Label icon={Wallet} />
   */
  icon?: LucideIcon | any;
  /**
   * Màu sắc chính của label
   */
  color?: LabelColor | any;
  /**
   * Màu nền của label
   * - Nếu không truyền: tự động chọn nền mềm (soft) dựa theo `color`
   * - 'none': dùng nền mặc định (surface)
   */
  background?: LabelColor | 'none';
  /**
   * Kích thước
   */
  size?: LabelSize;
  /**
   * Căn lề nội dung
   */
  align?: 'left' | 'center';
  /**
   * Custom style
   */
  style?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  subtitleStyle?: StyleProp<TextStyle>;
}

const createStyles = (theme: ReturnType<typeof useTheme>) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderRadius: theme.borderRadius.sm,
      padding: theme.spacing.xs,
      ...theme.shadows.sm,
    },
    textContainer: {
      flexDirection: 'column',
    },
    title: {
      ...theme.typography.body,
      color: theme.colors.textPrimary,
      fontWeight: theme.fontWeight.semibold,
    },
    subtitle: {
      ...theme.typography.caption,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    icon: {
      marginRight: theme.spacing.sm,
    },
  });

export const Label: React.FC<LabelProps> = ({
  title,
  subtitle,
  icon,
  color = 'default',
  background,
  size = 'md',
  align = 'left',
  style,
  titleStyle,
  subtitleStyle,
}) => {
  const theme = useTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);

  // Không có gì để show thì return null
  if (!title && !subtitle && !icon) {
    return null;
  }

  const resolveColorToken = (token: LabelColor): string => {
    switch (token) {
      case 'primary':
        return theme.colors.primary;
      case 'secondary':
        return theme.colors.secondary;
      case 'success':
        return theme.colors.success;
      case 'warning':
        return theme.colors.warning;
      case 'error':
        return theme.colors.error;
      case 'muted':
        return theme.colors.textSecondary;
      default:
        return theme.colors.textPrimary;
    }
  };

  const resolvedColor = (() => {
    switch (color) {
      case 'primary':
        return theme.colors.primary;
      case 'secondary':
        return theme.colors.secondary;
      case 'success':
        return theme.colors.success;
      case 'warning':
        return theme.colors.warning;
      case 'error':
        return theme.colors.error;
      case 'muted':
        return theme.colors.textSecondary;
      default:
        return theme.colors.textPrimary;
    }
  })();

  // Tự động chọn nền mềm (soft background) dựa theo màu chính
  const resolvedBackground = (() => {
    const bgToken: LabelColor | 'none' =
      background !== undefined
        ? background
        : color === 'default'
        ? 'none'
        : color;

    if (bgToken === 'none') {
      return theme.colors.surface;
    }

    switch (bgToken) {
      case 'primary':
        // Dùng primaryLight với opacity nhẹ
        return theme.colors.primaryLight + '20';
      case 'secondary':
        return theme.colors.secondaryLight + '20';
      case 'success':
        return resolveColorToken('success') + '20';
      case 'warning':
        return resolveColorToken('warning') + '20';
      case 'error':
        return resolveColorToken('error') + '20';
      case 'muted':
        return theme.colors.backgroundSecondary;
      default:
        return theme.colors.surface;
    }
  })();

  const resolvedBorderColor =
    color === 'default' && (background === undefined || background === 'none')
      ? theme.colors.border
      : resolvedColor;

  const fontSize = (() => {
    switch (size) {
      case 'sm':
        return theme.fontSize.sm;
      case 'lg':
        return theme.fontSize.lg;
      default:
        return theme.fontSize.base;
    }
  })();

  const iconSize = (() => {
    switch (size) {
      case 'sm':
        return 16;
      case 'lg':
        return 28;
      default:
        return 20;
    }
  })();

  return (
    <View
      style={[
        styles.container,
        {
          justifyContent: align === 'center' ? 'center' : 'flex-start',
          backgroundColor: resolvedBackground,
          borderColor: resolvedBorderColor,
        },
        style,
      ]}
    >
      {icon && (
        <View style={styles.icon}>
          <Icon name={icon} size={iconSize} color={resolvedColor} />
        </View>
      )}

      {(title || subtitle) && (
        <View style={styles.textContainer}>
          {title && (
            <Text
              style={[
                styles.title,
                { color: resolvedColor, fontSize },
                titleStyle,
              ]}
            >
              {title}
            </Text>
          )}
          {subtitle && (
            <Text style={[styles.subtitle, subtitleStyle]}>{subtitle}</Text>
          )}
        </View>
      )}
    </View>
  );
};

export default Label;
