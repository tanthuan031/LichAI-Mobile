import React, { useMemo } from 'react';
import { View, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@hooks';
import { theme as themeConfig } from '@config/theme';
import { useUIStore } from '@stores/uiStore';

/**
 * Loading Component
 * Global loading overlay. Uses useTheme() so colors follow dark/light.
 */
export const Loading: React.FC = () => {
  const theme = useTheme();
  const isLoading = useUIStore(state => state.isLoading);
  const loadingMessage = useUIStore(state => state.loadingMessage);
  const insets = useSafeAreaInsets();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        overlay: {
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: theme.colors.overlay,
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
        },
        container: {
          backgroundColor: theme.colors.surface,
          borderRadius: themeConfig.borderRadius.xl,
          padding: theme.spacing.xl,
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: 120,
          minHeight: 120,
          ...themeConfig.shadows.lg,
        },
        message: {
          ...themeConfig.typography.body,
          color: theme.colors.textPrimary,
          marginTop: theme.spacing.md,
          textAlign: 'center',
        },
      }),
    [theme.colors, theme.spacing],
  );

  if (!isLoading) return null;

  return (
    <View
      style={[
        styles.overlay,
        { paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
    >
      <View style={styles.container}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        {loadingMessage && (
          <Text style={styles.message}>{loadingMessage}</Text>
        )}
      </View>
    </View>
  );
};

export default Loading;

