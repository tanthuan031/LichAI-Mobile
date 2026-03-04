import { theme as themeConfig } from '@config/theme';
import { useTheme } from '@hooks';
import React from 'react';
import {
  TouchableOpacity,
  TouchableOpacityProps,
  View,
  ViewStyle,
} from 'react-native';

export interface CardProps extends Omit<TouchableOpacityProps, 'style'> {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: keyof typeof themeConfig.spacing;
  shadow?: keyof typeof themeConfig.shadows;
  onPress?: () => void;
  variant?: 'default' | 'glass';
}

/**
 * Card Component
 * Reusable card component with shadow and padding options
 */
export const Card: React.FC<CardProps> = ({
  children,
  style,
  padding = 'md',
  shadow = 'md',
  onPress,
  variant = 'default',
  ...props
}) => {
  const { colors, spacing, borderRadius, shadows } = useTheme();

  const isGlass = variant === 'glass';

  const cardStyle = [
    {
      backgroundColor: isGlass ? colors.glassSurface : colors.surface,
      borderRadius: borderRadius.lg,
      borderWidth: isGlass ? 1 : 1,
      borderColor: isGlass ? colors.glassBorder : colors.borderLight,
      padding: spacing[padding],
      ...(isGlass ? {} : shadows[shadow]),
    },
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        style={cardStyle}
        onPress={onPress}
        {...props}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={cardStyle} {...props}>
      {children}
    </View>
  );
};

export default Card;
