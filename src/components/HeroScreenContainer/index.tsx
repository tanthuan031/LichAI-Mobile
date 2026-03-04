/**
 * HeroScreenContainer Component
 * Container for screens with hero image and overlaying content card
 * Used for detail screens like PostDetail, ProductDetail, etc.
 * Features parallax scroll effect where content slides over fixed hero image
 */

import { useTheme } from '@hooks';
import type { LucideIcon } from 'lucide-react-native';
import React, { ReactNode } from 'react';
import {
  Image,
  ImageSourcePropType,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { Icon } from '../Icon';

export interface HeroHeaderButton {
  /**
   * Icon component from lucide-react-native
   */
  icon: LucideIcon;
  /**
   * Callback when button is pressed
   */
  onPress: () => void;
  /**
   * Icon color (optional, defaults to textPrimary)
   */
  iconColor?: string;
  /**
   * Fill color for icons like Heart (optional)
   */
  fill?: string;
  /**
   * Active opacity
   */
  activeOpacity?: number;
}

export interface HeroScreenContainerProps {
  /**
   * Hero image source (can be URL or local image)
   */
  heroImage?: string | ImageSourcePropType;
  /**
   * Hero image height
   * @default 360
   */
  heroHeight?: number;
  /**
   * Left header button (usually back button)
   */
  leftButton?: HeroHeaderButton;
  /**
   * Right header button (usually favorite/share)
   */
  rightButton?: HeroHeaderButton;
  /**
   * Content to display in the overlaying card
   */
  children: ReactNode;
  /**
   * Additional content style for the content card
   */
  contentStyle?: ViewStyle;
  /**
   * Bottom action bar content (usually buttons)
   */
  actionBar?: ReactNode;
  /**
   * Show loading state
   */
  loading?: boolean;
  /**
   * Loading text
   */
  loadingText?: string;
  /**
   * Status bar style
   * @default 'light-content'
   */
  statusBarStyle?: 'light-content' | 'dark-content';
}

/**
 * HeroScreenContainer
 * A reusable container for detail screens with hero image and content overlay
 * Features parallax scroll effect
 */
export default function HeroScreenContainer({
  heroImage,
  heroHeight = 360,
  leftButton,
  rightButton,
  children,
  contentStyle,
  actionBar,
  loading = false,
  loadingText = 'Đang tải...',
  statusBarStyle = 'light-content',
}: HeroScreenContainerProps) {
  const theme = useTheme();

  const styles = {
    container: {
      flex: 1,
      backgroundColor: theme.colors.backgroundSecondary,
    },
    // Fixed Hero Image Section
    heroSection: {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      right: 0,
      height: heroHeight,
      backgroundColor: theme.colors.backgroundTertiary,
      zIndex: 0,
    },
    heroImage: {
      height: heroHeight,
    },
    heroOverlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0,0,0,0.2)',
    },
    // Fixed Header Buttons
    headerButtons: {
      position: 'absolute' as const,
      top: theme.spacing.xl + 20,
      left: 0,
      right: 0,
      flexDirection: 'row' as const,
      justifyContent: 'space-between' as const,
      paddingHorizontal: theme.spacing.lg,
      zIndex: 10,
    },
    iconButton: {
      width: 40,
      height: 40,
      borderRadius: theme.borderRadius.full,
      backgroundColor: 'rgba(255,255,255,0.95)',
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      ...theme.shadows.md,
    },
    emptyButtonSpace: {
      width: 40,
      height: 40,
    },
    // Scrollable Content
    scrollView: {
      flex: 1,
      zIndex: 1,
    },
    scrollContent: {
      paddingTop: heroHeight - theme.spacing.xl,
      paddingBottom: actionBar ? 120 : theme.spacing.xl,
    },
    // Content Card (slides over hero)
    contentCard: {
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: theme.borderRadius['3xl'],
      borderTopRightRadius: theme.borderRadius['3xl'],
      paddingTop: theme.spacing.xl,
      paddingHorizontal: theme.spacing.lg,
      minHeight: 600,
      ...theme.shadows.xl,
      ...contentStyle,
    },
    // Action Bar
    actionBar: {
      position: 'absolute' as const,
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: theme.colors.surface,
      paddingHorizontal: theme.spacing.lg,
      paddingTop: theme.spacing.lg,
      paddingBottom: theme.spacing.xl,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      ...theme.shadows.xl,
      zIndex: 20,
    },
    // Loading
    centerBox: {
      flex: 1,
      justifyContent: 'center' as const,
      alignItems: 'center' as const,
      backgroundColor: theme.colors.background,
    },
    loadingLabel: {
      ...theme.typography.body,
      color: theme.colors.textSecondary,
      marginTop: theme.spacing.md,
    },
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle={statusBarStyle} />
        <View style={styles.centerBox}>
          <Text style={styles.loadingLabel}>{loadingText}</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle={statusBarStyle} />

      {/* Fixed Hero Image */}
      <View style={styles.heroSection}>
        {heroImage ? (
          typeof heroImage === 'string' ? (
            <Image
              source={{ uri: heroImage }}
              style={styles.heroImage}
              resizeMode="cover"
            />
          ) : (
            <Image
              source={heroImage}
              style={styles.heroImage}
              resizeMode="cover"
            />
          )
        ) : (
          <View style={styles.heroImage} />
        )}
        <View style={styles.heroOverlay} />
      </View>

      {/* Fixed Header Buttons */}
      {(leftButton || rightButton) && (
        <View style={styles.headerButtons}>
          {leftButton ? (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={leftButton.onPress}
              activeOpacity={leftButton.activeOpacity || 0.8}
            >
              <Icon
                name={leftButton.icon}
                size={20}
                color={leftButton.iconColor || theme.colors.textPrimary}
              />
            </TouchableOpacity>
          ) : (
            <View style={styles.emptyButtonSpace} />
          )}

          {rightButton && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={rightButton.onPress}
              activeOpacity={rightButton.activeOpacity || 0.8}
            >
              <Icon
                name={rightButton.icon}
                size={20}
                color={rightButton.iconColor || theme.colors.textPrimary}
              />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Scrollable Content Card */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        scrollEventThrottle={16}
      >
        <View style={styles.contentCard}>{children}</View>
      </ScrollView>

      {/* Fixed Action Bar */}
      {actionBar && <View style={styles.actionBar}>{actionBar}</View>}
    </View>
  );
}
