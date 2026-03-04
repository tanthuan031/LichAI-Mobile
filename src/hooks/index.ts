/**
 * Hooks Barrel Export
 * Add your custom hooks here
 */

import { theme, LightTheme, DarkTheme } from '@config/theme';
import { useAppStore } from '@stores/appStore';
import { Theme as NavigationTheme } from '@react-navigation/native';

// Theme hook with dark / light support
export const useTheme = () => {
  const isDarkMode = useAppStore(state => state.isDarkMode);
  const primaryOverride = useAppStore(state => state.primaryColor);
  const backgroundImage = useAppStore(state => state.backgroundImage);

  const baseColors = isDarkMode ? theme.darkColors : theme.colors;

  // Determine if we should use the seasonal "Tet" palette
  // or a custom primary color
  const isTetRed =
    primaryOverride === theme.colors.tet.primary ||
    primaryOverride === '#E63946' ||
    primaryOverride === '#EF4444';

  const seasonalColors = isTetRed
    ? isDarkMode
      ? theme.darkColors.tet
      : theme.colors.tet
    : null;

  const colors = {
    ...baseColors,
    primary: seasonalColors ? seasonalColors.primary : primaryOverride,
    primaryDark: seasonalColors
      ? seasonalColors.primaryDark
      : baseColors.primaryDark,
    primaryLight: seasonalColors
      ? seasonalColors.primaryLight
      : baseColors.primaryLight,
    // When global background image is set, use transparent so AppLayout's ImageBackground shows
    ...(backgroundImage ? { background: 'transparent' as const } : {}),
  };

  const navColors = {
    ...(isDarkMode ? DarkTheme.colors : LightTheme.colors),
    primary: colors.primary,
    background: colors.background,
    card: backgroundImage
      ? ('transparent' as const)
      : (isDarkMode ? theme.darkColors.surface : theme.colors.surface),
    text: colors.textPrimary,
    border: colors.border,
  };

  return {
    colors,
    spacing: theme.spacing,
    fontSize: theme.fontSize,
    fontWeight: theme.fontWeight,
    typography: theme.typography,
    borderRadius: theme.borderRadius,
    shadows: theme.shadows,
    navigationTheme: {
      ...(isDarkMode ? DarkTheme : LightTheme),
      colors: navColors,
    } as NavigationTheme,
    isDarkMode,
    flex: theme.flex,
  };
};

export { useTranslation } from './useTranslation';
export { useFormValidation } from './useFormValidation';
export { useLoading } from './useLoading';
export { useToast } from './useToast';
export { useListPagination } from './useListPagination';
export type {
  UseListPaginationReturn,
  ListPaginationOptions,
} from './useListPagination';
export { useGetById } from './useGetById';
export type { UseGetByIdReturn, GetByIdOptions } from './useGetById';
export { useList } from './useList';
export type { UseListReturn, ListOptions } from './useList';
export { useObject } from './useObject';
export type { UseObjectReturn, ObjectOptions } from './useObject';
export { useDebounce } from './useDebounce';
export { useAppStore } from '@stores/appStore';
