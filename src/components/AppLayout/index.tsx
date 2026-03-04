import React, { useMemo } from 'react';
import {
  StyleSheet,
  View,
  StatusBar,
  ImageBackground,
  ImageSourcePropType,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from '@config/keyboard';
import { theme } from '@config/theme';
import { useAppStore } from '@stores/appStore';
import { BACKGROUND_PRESET_SOURCES } from '@assets';

interface AppLayoutProps {
  children: React.ReactNode;
}

/**
 * Resolve backgroundImage from store (string key, number legacy, or URL) to Image source.
 */
function resolveBackgroundSource(
  backgroundImage: string | number | null,
): ImageSourcePropType | null {
  if (backgroundImage == null) return null;
  if (typeof backgroundImage === 'number') return backgroundImage;
  const preset = BACKGROUND_PRESET_SOURCES[backgroundImage as keyof typeof BACKGROUND_PRESET_SOURCES];
  if (preset != null) return preset;
  if (backgroundImage.startsWith('http')) return { uri: backgroundImage };
  return null;
}

/**
 * AppLayout Component
 * Default layout wrapper that applies to the entire app.
 * Includes theme (dark/light), global background image from Settings,
 * and safe area handling. Background image is mounted once here so
 * it is not reloaded on every screen.
 */
export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const isDarkMode = useAppStore(state => state.isDarkMode);
  const backgroundImage = useAppStore(state => state.backgroundImage);

  const backgroundSource = useMemo(
    () => resolveBackgroundSource(backgroundImage),
    [backgroundImage],
  );

  const backgroundColor = isDarkMode
    ? theme.darkColors.background
    : theme.colors.background;

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <KeyboardProvider>
          <StatusBar
            barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            backgroundColor={backgroundColor}
          />
          {backgroundSource ? (
            <ImageBackground
              source={backgroundSource}
              style={styles.container}
              resizeMode="cover"
            >
              <View style={[styles.container, styles.transparent]}>
                {children}
              </View>
            </ImageBackground>
          ) : (
            <View style={[styles.container, { backgroundColor }]}>
              {children}
            </View>
          )}
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  transparent: {
    backgroundColor: 'transparent',
  },
});

export default AppLayout;
