import normalize from 'react-native-normalize';
import {
  DefaultTheme,
  DarkTheme as NavigationDarkTheme,
  Theme as NavigationTheme,
} from '@react-navigation/native';

/**
 * Theme Configuration
 * Centralized theme configuration for the entire app
 * Integrated with React Navigation themes
 */

// Base sizes
// const BASE_SIZE = 16;
export const statusBarHeight = normalize(64);
// Spacing scale
export const spacing = {
  none: 0,
  xs: normalize(4),
  sm: normalize(8),
  md: normalize(16),
  lg: normalize(24),
  xl: normalize(32),
  xxl: normalize(48),
  xxxl: normalize(64),
};

// Font sizes
export const fontSize = {
  xs: normalize(10),
  sm: normalize(12),
  md: normalize(14),
  base: normalize(16),
  lg: normalize(18),
  xl: normalize(20),
  '2xl': normalize(24),
  '3xl': normalize(30),
  '4xl': normalize(36),
  '5xl': normalize(48),
};

// Font weights
export const fontWeight = {
  thin: '100' as const,
  light: '300' as const,
  normal: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
  black: '900' as const,
};

// Line heights (as multipliers, not normalized)
export const lineHeight = {
  none: 1,
  tight: 1.25,
  snug: 1.375,
  normal: 1.5,
  relaxed: 1.625,
  loose: 2,
};

// Border radius
export const borderRadius = {
  none: 0,
  sm: normalize(4),
  md: normalize(8),
  lg: normalize(12),
  xl: normalize(16),
  '2xl': normalize(20),
  '3xl': normalize(24),
  '4xl': normalize(28),
  '5xl': normalize(32),
  '6xl': normalize(36),
  '7xl': normalize(40),
  '8xl': normalize(44),
  '9xl': normalize(48),
  '10xl': normalize(52),
  '11xl': normalize(56),
  '12xl': normalize(60),
  '13xl': normalize(64),
  '14xl': normalize(68),
  full: 9999,
};

// Colors - Light theme (contrast-optimized, no blur/bleed on white & gray)
export const colors = {
  // Primary colors: Electric Teal
  primary: '#14B8A6',
  primaryDark: '#0D9488',
  primaryLight: '#CCFBF1',

  // Secondary colors: Royal Violet
  secondary: '#8B5CF6',
  secondaryDark: '#6D28D9',
  secondaryLight: '#EDE9FE',

  // Neutral scale (distinct steps, no overlap with text)
  white: '#FFFFFF',
  black: '#0F172A',
  gray50: '#F8FAFC',
  gray100: '#F1F5F9',
  gray200: '#E2E8F0',
  gray300: '#CBD5E1',
  gray400: '#94A3B8',
  gray500: '#64748B',
  gray600: '#475569',
  gray700: '#334155',
  gray800: '#1E293B',
  gray900: '#0F172A',

  // Semantic (readable on light bg)
  success: '#059669',
  warning: '#D97706',
  error: '#DC2626',
  info: '#2563EB',

  // Backgrounds (clearly separated from text dark)
  background: '#F8FAFC',
  backgroundSecondary: '#FFFFFF',
  backgroundTertiary: '#F1F5F9',

  // Surfaces (white/gray, text stays dark)
  surface: '#FFFFFF',
  surfaceSecondary: '#F8FAFC',

  // Text: high contrast on background/surface, never blends
  textPrimary: '#0F172A',   // ~15:1 on #F8FAFC, ~16:1 on white
  textSecondary: '#334155',  // ~8:1 on white, clear hierarchy
  textTertiary: '#64748B',   // ~5:1 on white, still readable
  textInverse: '#FFFFFF',

  // Borders (visible on surface, not same as bg)
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  borderDark: '#CBD5E1',

  // Overlay
  overlay: 'rgba(15, 23, 42, 0.45)',
  overlayLight: 'rgba(15, 23, 42, 0.25)',

  // Glass (readable text on top)
  glassSurface: 'rgba(255, 255, 255, 0.72)',
  glassBorder: 'rgba(203, 213, 225, 0.5)',

  // Seasonal: Tet
  tet: {
    primary: '#DC2626',
    primaryDark: '#B91C1C',
    primaryLight: '#FECACA',
  },
};

// Dark theme colors (contrast-optimized, no bleed)
export const darkColors = {
  // Primary
  primary: '#2DD4BF',
  primaryDark: '#14B8A6',
  primaryLight: '#99F6E4',

  // Secondary
  secondary: '#A78BFA',
  secondaryDark: '#8B5CF6',
  secondaryLight: '#DDD6FE',

  // Neutral (backgrounds darker than borders/text)
  white: '#FFFFFF',
  black: '#000000',
  gray50: '#030712',
  gray100: '#0B0F1A',
  gray200: '#1E293B',
  gray300: '#334155',
  gray400: '#475569',
  gray500: '#64748B',
  gray600: '#94A3B8',
  gray700: '#CBD5E1',
  gray800: '#E2E8F0',
  gray900: '#F8FAFC',

  // Semantic (visible on dark bg)
  success: '#34D399',
  warning: '#FCD34D',
  error: '#F87171',
  info: '#60A5FA',

  // Backgrounds (distinct from surface)
  background: '#030712',
  backgroundSecondary: '#0B1120',
  backgroundTertiary: '#1E293B',

  // Surfaces (cards pop from bg)
  surface: '#0F172A',
  surfaceSecondary: '#1E293B',

  // Text: readable on dark, never same as border/bg
  textPrimary: '#F8FAFC',
  textSecondary: '#E2E8F0',
  textTertiary: '#94A3B8',
  textInverse: '#0F172A',

  // Borders (visible on surface)
  border: '#334155',
  borderLight: '#1E293B',
  borderDark: '#475569',

  // Overlay
  overlay: 'rgba(0, 0, 0, 0.65)',
  overlayLight: 'rgba(0, 0, 0, 0.45)',

  // Glass
  glassSurface: 'rgba(15, 23, 42, 0.7)',
  glassBorder: 'rgba(255, 255, 255, 0.1)',

  // Seasonal: Tet
  tet: {
    primary: '#F87171',
    primaryDark: '#EF4444',
    primaryLight: '#FECACA',
  },
};

// Shadows
export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
};

// Typography presets
export const typography = {
  h1: {
    fontSize: fontSize['4xl'],
    fontWeight: fontWeight.bold,
    lineHeight: fontSize['4xl'] * lineHeight.tight,
  },
  h2: {
    fontSize: fontSize['3xl'],
    fontWeight: fontWeight.bold,
    lineHeight: fontSize['3xl'] * lineHeight.tight,
  },
  h3: {
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.semibold,
    lineHeight: fontSize['2xl'] * lineHeight.snug,
  },
  h4: {
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semibold,
    lineHeight: fontSize.xl * lineHeight.normal,
  },
  h5: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.medium,
    lineHeight: fontSize.lg * lineHeight.normal,
  },
  h6: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.medium,
    lineHeight: fontSize.base * lineHeight.normal,
  },
  body: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.normal,
    lineHeight: fontSize.base * lineHeight.normal,
  },
  bodyLarge: {
    fontSize: fontSize.lg,
    fontWeight: fontWeight.normal,
    lineHeight: fontSize.lg * lineHeight.normal,
  },
  bodyMedium: {
    fontSize: fontSize.md,
    fontWeight: fontWeight.normal,
    lineHeight: fontSize.md * lineHeight.normal,
  },
  bodySmall: {
    fontSize: fontSize.sm,
    fontWeight: fontWeight.normal,
    lineHeight: fontSize.sm * lineHeight.normal,
  },
  caption: {
    fontSize: fontSize.xs,
    fontWeight: fontWeight.normal,
    lineHeight: fontSize.xs * lineHeight.normal,
  },
  button: {
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    lineHeight: fontSize.base * lineHeight.normal,
  },
};

export const flex = {
  flexRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
  },
  flexCol: {
    flexDirection: 'column' as const,
    alignItems: 'center' as const,
  },
  flexRowCenter: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  flexColCenter: {
    flexDirection: 'column' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  },
  flexRowBetween: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
  flexColBetween: {
    flexDirection: 'column' as const,
    alignItems: 'center' as const,
    justifyContent: 'space-between' as const,
  },
};
// Export theme object
export const theme = {
  spacing,
  fontSize,
  fontWeight,
  lineHeight,
  borderRadius,
  colors,
  darkColors,
  shadows,
  typography,
  flex,
};

// React Navigation Themes - Extended from DefaultTheme and DarkTheme
export const LightTheme: NavigationTheme = {
  ...DefaultTheme,
  dark: false,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    background: colors.background,
    card: colors.surface,
    text: colors.textPrimary,
    border: colors.border,
    notification: colors.primary,
  },
};

export const DarkTheme: NavigationTheme = {
  ...NavigationDarkTheme,
  dark: true,
  colors: {
    ...NavigationDarkTheme.colors,
    primary: darkColors.primary,
    background: darkColors.background,
    card: darkColors.surface,
    text: darkColors.textPrimary,
    border: darkColors.border,
    notification: darkColors.primary,
  },
};

export default theme;
