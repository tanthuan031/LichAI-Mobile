import React from 'react';
import { useTheme } from '@hooks';
import type { LucideIcon } from 'lucide-react-native';
import { House, FileText, MessageCircle, Settings } from 'lucide-react-native';

// Icon name mapping for convenience
const iconMap: Record<string, LucideIcon> = {
  House,
  FileText,
  MessageCircle,
  Settings,
};

interface IconProps {
  /**
   * Icon component from lucide-react-native
   * Example: import { Camera } from 'lucide-react-native'; <Icon name={Camera} />
   */
  name: LucideIcon;
  /**
   * Icon color
   * @default 'currentColor'
   */
  color?: string;
  /**
   * Icon size in pixels
   * @default 24
   */
  size?: number;
  /**
   * Stroke width
   * @default 2
   */
  strokeWidth?: number;
  /**
   * Absolute stroke width
   * @default false
   */
  absoluteStrokeWidth?: boolean;
}

/**
 * Custom Icon component wrapper for Lucide React Native icons
 * Supports all Lucide React Native props
 *
 * @example
 * import { Camera } from 'lucide-react-native';
 * <Icon name={Camera} color="red" size={48} />
 */
export const Icon = ({
  name: IconComponent,
  color,
  size = 24,
  strokeWidth = 2,
  absoluteStrokeWidth = false,
  ...props
}: IconProps) => {
  return (
    <IconComponent
      color={color}
      size={size}
      strokeWidth={strokeWidth}
      absoluteStrokeWidth={absoluteStrokeWidth}
      {...props}
    />
  );
};

interface TabBarIconProps {
  icon: LucideIcon;
  focused: boolean;
  size?: number;
  color?: string; // Color provided by React Navigation (tabBarActiveTintColor/tabBarInactiveTintColor)
}

/**
 * Reactive TabBarIcon component
 */
const TabBarIcon = ({ icon, focused, size = 24, color }: TabBarIconProps) => {
  const theme = useTheme();

  // If color is not provided by React Navigation, use theme defaults
  const iconColor =
    color || (focused ? theme.colors.primary : theme.colors.textSecondary);

  return <Icon name={icon} size={size} color={iconColor} />;
};

/**
 * Creates a tab bar icon with focused/unfocused states
 *
 * @param iconName - Icon name string (must be in iconMap) or icon component
 * @param focused - Whether the tab is currently focused
 * @param size - Icon size (default: 24)
 * @param focusedColor - DEPRECATED: Use Tab Navigator's activeTintColor
 * @param unfocusedColor - DEPRECATED: Use Tab Navigator's inactiveTintColor
 */
export const createTabBarIcon = (
  iconNameOrComponent: string | LucideIcon,
  focused: boolean,
  size: number = 24,
  focusedColor?: string,
  unfocusedColor?: string,
) => {
  // Determine which icon component to use
  let IconComponent: LucideIcon;

  if (typeof iconNameOrComponent === 'string') {
    IconComponent = iconMap[iconNameOrComponent] || House;
  } else {
    IconComponent = iconNameOrComponent;
  }

  return (
    <TabBarIcon
      icon={IconComponent}
      focused={focused}
      size={size}
      color={focused ? focusedColor : unfocusedColor}
    />
  );
};
