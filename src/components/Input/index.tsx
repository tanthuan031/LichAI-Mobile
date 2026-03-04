import React, { useMemo, useState } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  TextInputProps,
  ViewStyle,
  TextStyle,
  TouchableOpacity,
} from 'react-native';
import { useTheme } from '@hooks';
import { theme as themeConfig } from '@config/theme';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  labelStyle?: TextStyle;
  errorStyle?: TextStyle;
  secureTextEntry?: boolean;
  showPasswordToggle?: boolean;
}

/**
 * Input Component
 * Reusable input component with label, error handling, and icons.
 * Uses useTheme() so colors follow dark/light mode.
 */
export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  leftIcon,
  rightIcon,
  containerStyle,
  inputStyle,
  labelStyle,
  errorStyle,
  secureTextEntry = false,
  showPasswordToggle = false,
  ...props
}) => {
  const theme = useTheme();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const hasError = !!error;
  const displayPasswordToggle = secureTextEntry && showPasswordToggle;

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          marginBottom: theme.spacing.md,
        },
        label: {
          ...themeConfig.typography.bodySmall,
          color: theme.colors.textPrimary,
          marginBottom: theme.spacing.xs,
          fontWeight: themeConfig.fontWeight.medium,
        },
        inputContainer: {
          flexDirection: 'row' as const,
          alignItems: 'center' as const,
          borderWidth: 1,
          borderColor: theme.colors.border,
          borderRadius: themeConfig.borderRadius.md,
          backgroundColor: theme.colors.surface,
          minHeight: 48,
        },
        inputContainerFocused: {
          borderColor: theme.colors.primary,
          ...themeConfig.shadows.sm,
        },
        inputContainerError: {
          borderColor: theme.colors.error,
        },
        input: {
          flex: 1,
          color: theme.colors.textPrimary,
          paddingHorizontal: theme.spacing.md,
          paddingVertical: theme.spacing.sm,
          fontSize: themeConfig.fontSize.base,
        },
        inputWithLeftIcon: {
          paddingLeft: theme.spacing.xs,
        },
        inputWithRightIcon: {
          paddingRight: theme.spacing.xs,
        },
        leftIcon: {
          paddingLeft: theme.spacing.md,
          justifyContent: 'center' as const,
          alignItems: 'center' as const,
        },
        rightIcon: {
          paddingRight: theme.spacing.md,
          justifyContent: 'center' as const,
          alignItems: 'center' as const,
        },
        passwordToggle: {
          fontSize: themeConfig.fontSize.lg,
          color: theme.colors.textSecondary,
        },
        error: {
          ...themeConfig.typography.caption,
          color: theme.colors.error,
          marginTop: theme.spacing.xs,
        },
        helperText: {
          ...themeConfig.typography.caption,
          color: theme.colors.textSecondary,
          marginTop: theme.spacing.xs,
        },
      }),
    [theme.colors, theme.spacing],
  );

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={[styles.label, labelStyle]}>{label}</Text>}
      <View
        style={[
          styles.inputContainer,
          isFocused && styles.inputContainerFocused,
          hasError && styles.inputContainerError,
        ]}
      >
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        <TextInput
          placeholderTextColor={theme.colors.textTertiary}
          style={[
            styles.input,
            leftIcon ? styles.inputWithLeftIcon : undefined,
            rightIcon || displayPasswordToggle
              ? styles.inputWithRightIcon
              : undefined,
            inputStyle,
          ]}
          secureTextEntry={secureTextEntry && !isPasswordVisible}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        {displayPasswordToggle && (
          <TouchableOpacity
            style={styles.rightIcon}
            onPress={() => setIsPasswordVisible(!isPasswordVisible)}
          >
            <Text style={styles.passwordToggle}>
              {isPasswordVisible ? '👁️' : '👁️‍🗨️'}
            </Text>
          </TouchableOpacity>
        )}
        {rightIcon && !displayPasswordToggle && (
          <View style={styles.rightIcon}>{rightIcon}</View>
        )}
      </View>
      {hasError && <Text style={[styles.error, errorStyle]}>{error}</Text>}
      {helperText && !hasError && (
        <Text style={styles.helperText}>{helperText}</Text>
      )}
    </View>
  );
};

export default Input;
