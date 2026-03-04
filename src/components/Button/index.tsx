import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  TouchableOpacityProps,
  View,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '@hooks';
import { LucideIcon } from 'lucide-react-native';
import { Icon } from '@components/Icon';

export interface ButtonProps extends Omit<TouchableOpacityProps, 'style'> {
  title: string;
  variant?:
    | 'primary'
    | 'secondary'
    | 'outline'
    | 'ghost'
    | 'danger'
    | 'warning';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  useGradient?: boolean;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
}

/**
 * Button Component
 * Reusable button component with multiple variants and sizes
 */
export const Button: React.FC<ButtonProps> = ({
  title,
  variant = 'primary',
  size = 'small',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  textStyle,
  useGradient = false,
  icon,
  iconPosition = 'left',
  ...props
}) => {
  const isDisabled = disabled || loading;
  const { colors, spacing, borderRadius, typography, fontSize } = useTheme();

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      borderRadius: borderRadius.md,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
    };

    // Size styles
    const sizeStyles = {
      small: {
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        minHeight: 36,
      },
      medium: {
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.lg,
        minHeight: 42,
      },
      large: {
        paddingVertical: spacing.lg,
        paddingHorizontal: spacing.xl,
        minHeight: 52,
      },
    };

    // Variant styles
    const variantStyles = {
      primary: {
        backgroundColor: colors.primary,
      },
      secondary: {
        backgroundColor: colors.secondary,
      },
      outline: {
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: colors.primary,
      },
      ghost: {
        backgroundColor: 'transparent',
      },
      danger: {
        backgroundColor: colors.error,
      },
      warning: {
        backgroundColor: colors.warning,
      },
    };

    return {
      ...baseStyle,
      ...sizeStyles[size],
      ...variantStyles[variant],
      ...(fullWidth && { width: '100%' }),
      ...(isDisabled && { opacity: 0.5 }),
      ...style,
    };
  };

  const getTextStyle = (): TextStyle => {
    const baseStyle: TextStyle = {
      ...typography.button,
    };

    const sizeStyles = {
      small: { fontSize: fontSize.sm },
      medium: { fontSize: fontSize.base },
      large: { fontSize: fontSize.lg },
    };

    const variantTextStyles = {
      primary: { color: colors.white },
      secondary: { color: colors.white },
      outline: { color: colors.primary },
      ghost: { color: colors.primary },
      danger: { color: colors.white },
      warning: { color: colors.white },
    } as const;

    return {
      ...baseStyle,
      ...sizeStyles[size],
      ...variantTextStyles[variant],
      ...textStyle,
    };
  };

  const buttonContent = (
    <>
      {loading && (
        <ActivityIndicator
          size="small"
          color={
            variant === 'outline' || variant === 'ghost'
              ? colors.primary
              : colors.white
          }
          style={{ marginRight: spacing.sm }}
        />
      )}
      <View
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}
      >
        {icon && iconPosition === 'left' && (
          <Icon name={icon} color={colors.white} />
        )}
        <Text style={getTextStyle()}>{title}</Text>
        {icon && iconPosition === 'right' && (
          <Icon name={icon} color={colors.white} />
        )}
      </View>
    </>
  );

  if (useGradient && (variant === 'primary' || variant === 'secondary')) {
    const gradientColors =
      variant === 'primary'
        ? [colors.primary, colors.primaryDark]
        : [colors.secondary, colors.secondaryDark];

    return (
      <TouchableOpacity
        disabled={isDisabled}
        activeOpacity={0.8}
        style={[getButtonStyle(), { overflow: 'hidden' }]}
        {...props}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        {buttonContent}
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity
      disabled={isDisabled}
      activeOpacity={0.8}
      style={getButtonStyle()}
      {...props}
    >
      {buttonContent}
    </TouchableOpacity>
  );
};

export default Button;
