/**
 * ScreenContainer Component
 * Reusable container component that combines SafeAreaView and ScrollView
 * with common configurations for screens
 */

import { useTheme } from '@hooks';
import type { LucideIcon } from 'lucide-react-native';
import React, { ReactNode, useMemo } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  ScrollViewProps,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import {
  Edge,
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { useAppStore } from '@stores/appStore';
import { Icon } from '../Icon';

export type FixedButtonPosition =
  | 'bottom-right'
  | 'bottom-left'
  | 'top-right'
  | 'top-left'
  | 'center-right'
  | 'center-left';

export interface FixedButton {
  /**
   * Position of the fixed button
   */
  position: FixedButtonPosition;
  /**
   * Icon component from lucide-react-native
   * Example: import { Plus } from 'lucide-react-native'; icon={Plus}
   */
  icon?: LucideIcon;
  /**
   * Text label for the button (alternative to icon)
   */
  label?: string;
  /**
   * Callback when button is pressed
   */
  onPress: () => void;
  /**
   * Custom button style
   */
  buttonStyle?: ViewStyle;
  /**
   * Custom icon style (only applies when using icon)
   */
  iconStyle?: ViewStyle;
  /**
   * Custom label style (only applies when using label)
   */
  labelStyle?: TextStyle;
  /**
   * Icon color
   * @default theme.colors.white
   */
  iconColor?: string;
  /**
   * Icon size
   * @default 24
   */
  iconSize?: number;
  /**
   * Button size (width and height)
   * @default 56
   */
  size?: number;
  /**
   * Background color
   * @default theme.colors.primary
   */
  backgroundColor?: string;
  /**
   * Custom offset from edges (useful for adjusting position)
   */
  offset?: {
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
  };
}

export interface ScreenContainerProps {
  children: ReactNode;
  /**
   * SafeAreaView edges
   * @default ['top']
   */
  edges?: Edge[];
  /**
   * Container style (applied to SafeAreaView)
   */
  containerStyle?: ViewStyle;
  /**
   * Content style (applied to ScrollView contentContainerStyle or View style)
   */
  contentStyle?: ViewStyle;
  /**
   * Enable scrollable content (use ScrollView)
   * @default true
   */
  scrollable?: boolean;
  /**
   * Enable pull-to-refresh (only works when scrollable is true)
   */
  refreshing?: boolean;
  /**
   * Callback when pull-to-refresh is triggered (only works when scrollable is true)
   */
  onRefresh?: () => void;
  /**
   * Enable keyboard-aware behavior
   * - When scrollable=true: Uses KeyboardAwareScrollView to auto-scroll to focused input
   * - When scrollable=false: Uses KeyboardAvoidingView to push content above keyboard
   * @default true (automatically enabled when scrollable is true)
   */
  keyboardAware?: boolean;
  /**
   * Keyboard handling for ScrollView (keyboardShouldPersistTaps)
   * Controls whether taps on ScrollView should dismiss keyboard
   * Only applies when scrollable=true
   * Options: 'always' | 'never' | 'handled'
   * @default 'handled' (when keyboardAware is true)
   */
  keyboardShouldPersistTaps?: ScrollViewProps['keyboardShouldPersistTaps'];
  /**
   * Show vertical scroll indicator
   * Only works when scrollable is true
   * @default false
   */
  showsVerticalScrollIndicator?: boolean;
  /**
   * Disable default padding when scrollable is false (useful for FlatList)
   * When true and scrollable is false, no padding is applied to wrapper View
   * @default false
   */
  disableContentPadding?: boolean;
  /**
   * Has bottom tab bar - ScreenContainer will auto add paddingBottom to wrapper
   * When true and scrollable is false, paddingBottom will be automatically added
   * @default false
   */
  hasBottomTab?: boolean;
  /**
   * Fixed buttons that will be positioned absolutely and stay fixed when scrolling
   * These buttons will overlay the content
   */
  fixedButtons?: FixedButton[];

  fixedBottom?: ReactNode;
  /**
   * Ref to the ScrollView / KeyboardAwareScrollView (when scrollable is true).
   * Use to call scrollTo({ y: 0, animated: true }) etc.
   */
  scrollRef?: React.RefObject<ScrollView | null>;
  /**
   * Additional ScrollView props (only works when scrollable is true)
   */
  scrollViewProps?: Omit<
    ScrollViewProps,
    | 'contentContainerStyle'
    | 'showsVerticalScrollIndicator'
    | 'keyboardShouldPersistTaps'
    | 'refreshControl'
    | 'children'
  >;

  /**
   * Header component
   */
  header?: ReactNode;
  headerSafeArea?: ReactNode;
}

/**
 * ScreenContainer
 * A reusable container component that wraps SafeAreaView and ScrollView/View
 * with automatic keyboard handling support.
 *
 * Keyboard Handling:
 * - When scrollable=true: Uses KeyboardAwareScrollView to auto-scroll to focused input
 * - When scrollable=false: Uses KeyboardAvoidingView to push content above keyboard
 * - Set keyboardAware=false to disable keyboard handling
 *
 * keyboardShouldPersistTaps vs keyboardAware:
 * - keyboardShouldPersistTaps: Only for ScrollView, controls keyboard dismissal on tap
 * - keyboardAware: Controls whether keyboard handling is enabled (works for both scrollable and non-scrollable)
 * - They are NOT redundant: keyboardAware enables the feature, keyboardShouldPersistTaps fine-tunes ScrollView behavior
 *
 * Background image is applied at App level (AppLayout) so it loads once for the whole app.
 * When store has backgroundImage, container uses transparent background so the global bg shows.
 */
export default function ScreenContainer({
  children,
  edges = [], // ['top', 'bottom'],
  containerStyle,
  contentStyle,
  scrollable = true,
  refreshing,
  onRefresh,
  keyboardShouldPersistTaps,
  showsVerticalScrollIndicator = false,
  disableContentPadding = false,
  hasBottomTab = false,
  keyboardAware, // Will default based on scrollable
  fixedButtons = [],
  fixedBottom,
  scrollRef,
  scrollViewProps,
  header,
  headerSafeArea,
}: ScreenContainerProps) {
  const { colors, spacing, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const backgroundImage = useAppStore(state => state.backgroundImage);
  const TAB_BAR_HEIGHT = -10;

  // Determine keyboard handling behavior
  // - When scrollable=true: default to true (can be overridden)
  // - When scrollable=false: default to false (can be enabled explicitly)
  const shouldUseKeyboardAware =
    keyboardAware !== undefined ? keyboardAware : scrollable;

  // Calculate paddingBottom for bottom tab
  const paddingBottom = useMemo(() => {
    if (!hasBottomTab) {
      return 0;
    }
    // Tab bar + safe area + extra padding
    return TAB_BAR_HEIGHT + insets.bottom;
  }, [hasBottomTab, insets.bottom, TAB_BAR_HEIGHT]);

  const dynamicStyles = useMemo(() => {
    const baseStyles = {
      container: {
        backgroundColor: backgroundImage ? 'transparent' : colors.background,
        flex: 1,
      },
      scrollView: {
        flex: 1,
      },
    };

    // When scrollable is false and disableContentPadding is true (FlatList case)
    if (!scrollable && disableContentPadding) {
      return {
        ...baseStyles,
        content: {
          flex: 1, // Đảm bảo View wrapper có flex: 1 để FlatList full screen
          // Auto add paddingBottom when hasBottomTab is true
          paddingBottom: hasBottomTab ? paddingBottom : 0,
        },
      };
    }

    // Default padding for ScrollView
    return {
      ...baseStyles,
      content: disableContentPadding
        ? {}
        : {
            padding: spacing.md,
            paddingBottom: hasBottomTab ? paddingBottom : spacing.sm,
          },
    };
  }, [
    colors.background,
    spacing.md,
    spacing.sm,
    disableContentPadding,
    scrollable,
    hasBottomTab,
    paddingBottom,
    backgroundImage,
  ]);

  // Calculate fixed button styles
  const fixedButtonStyles = useMemo(() => {
    return fixedButtons.map(button => {
      const size = button.size || 56;
      const offset = button.offset || {};
      const baseStyle: ViewStyle = {
        position: 'absolute' as const,
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: button.backgroundColor || colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
        ...shadows.lg,
        ...button.buttonStyle,
      };

      // Calculate position based on button.position
      const positionStyle: ViewStyle = {};
      const bottomOffset = hasBottomTab ? TAB_BAR_HEIGHT : insets.bottom;
      const topOffset = insets.top;
      const sideOffset = spacing.lg;

      switch (button.position) {
        case 'bottom-right':
          positionStyle.bottom = offset.bottom ?? bottomOffset;
          positionStyle.right = offset.right ?? sideOffset;
          break;
        case 'bottom-left':
          positionStyle.bottom = offset.bottom ?? bottomOffset;
          positionStyle.left = offset.left ?? sideOffset;
          break;
        case 'top-right':
          positionStyle.top = offset.top ?? topOffset;
          positionStyle.right = offset.right ?? sideOffset;
          break;
        case 'top-left':
          positionStyle.top = offset.top ?? topOffset;
          positionStyle.left = offset.left ?? sideOffset;
          break;
        case 'center-right':
          positionStyle.top = '50%';
          positionStyle.right = offset.right ?? sideOffset;
          positionStyle.transform = [{ translateY: -size / 2 }];
          break;
        case 'center-left':
          positionStyle.top = '50%';
          positionStyle.left = offset.left ?? sideOffset;
          positionStyle.transform = [{ translateY: -size / 2 }];
          break;
      }

      return { ...baseStyle, ...positionStyle };
    });
  }, [
    fixedButtons,
    colors.primary,
    shadows.lg,
    hasBottomTab,
    insets,
    spacing,
    TAB_BAR_HEIGHT,
  ]);

  const renderFixedButtons = () => {
    if (fixedButtons.length === 0) return null;

    return (
      <View style={styles.fixedButtonsContainer} pointerEvents="box-none">
        {fixedButtons.map((button, index) => {
          const buttonStyle = fixedButtonStyles[index];
          const iconColor = button.iconColor || colors.white;
          const iconSize = button.iconSize || 24;

          return (
            <TouchableOpacity
              key={`fixed-button-${button.position}-${index}`}
              style={buttonStyle}
              onPress={button.onPress}
              activeOpacity={0.8}
            >
              {button.icon ? (
                <View style={button.iconStyle}>
                  <Icon name={button.icon} color={iconColor} size={iconSize} />
                </View>
              ) : button.label ? (
                <View style={button.labelStyle}>
                  <Text style={[styles.fixedButtonLabel, button.labelStyle]}>
                    {button.label}
                  </Text>
                </View>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  const content = (
    <>
      {headerSafeArea && headerSafeArea}
      {scrollable ? (
        // Scrollable content: Use ScrollView or KeyboardAwareScrollView
        shouldUseKeyboardAware ? (
          <KeyboardAwareScrollView
            ref={scrollRef}
            style={dynamicStyles.scrollView}
            contentContainerStyle={[dynamicStyles.content, contentStyle]}
            showsVerticalScrollIndicator={showsVerticalScrollIndicator}
            keyboardShouldPersistTaps={keyboardShouldPersistTaps || 'handled'}
            enableOnAndroid={true}
            enableAutomaticScroll={true}
            extraScrollHeight={Platform.OS === 'android' ? 100 : 20}
            enableResetScrollToCoords={false}
            scrollEnabled={true}
            keyboardOpeningTime={0}
            refreshControl={
              refreshing !== undefined && onRefresh ? (
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              ) : undefined
            }
            {...(scrollViewProps as any)}
          >
            {children}
          </KeyboardAwareScrollView>
        ) : (
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={[dynamicStyles.content, contentStyle]}
            showsVerticalScrollIndicator={showsVerticalScrollIndicator}
            keyboardShouldPersistTaps={keyboardShouldPersistTaps}
            refreshControl={
              refreshing !== undefined && onRefresh ? (
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              ) : undefined
            }
            {...scrollViewProps}
          >
            {children}
          </ScrollView>
        )
      ) : // Non-scrollable content: Use View or KeyboardAvoidingView
      shouldUseKeyboardAware ? (
        <KeyboardAvoidingView
          style={dynamicStyles.scrollView}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 40}
        >
          <View style={[dynamicStyles.content, contentStyle]}>{children}</View>
        </KeyboardAvoidingView>
      ) : (
        <View style={[dynamicStyles.content, contentStyle]}>{children}</View>
      )}
      {renderFixedButtons()}
      {fixedBottom && <View>{fixedBottom}</View>}
    </>
  );

  return (
    <>
      {header && header}
      <SafeAreaView
        style={[dynamicStyles.container, containerStyle]}
        edges={edges}
      >
        {content}
      </SafeAreaView>
    </>
  );
}

const styles = {
  fixedButtonsContainer: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'box-none' as const,
  },
  fixedButtonLabel: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold' as const,
  },
};
