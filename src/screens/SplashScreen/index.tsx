import React, { useMemo } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '@hooks';
import { Image } from '@components';
import { LOGO_IMAGE } from '@config/constants';

export interface SplashScreenProps {
  onLoad?: () => void;
}

/**
 * SplashScreen Component
 * Custom splash screen shown while app is initializing
 */
const SplashScreen: React.FC<SplashScreenProps> = ({ onLoad }) => {
  const theme = useTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 9999,
        },
        gradient: {
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        },
        content: {
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          width: '100%',
        },
        logoContainer: {
          marginBottom: theme.spacing.xl,
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
        },
        logoPlaceholder: {
          width: 120,
          height: 120,
          borderRadius: theme.borderRadius.xl,
          backgroundColor: theme.colors.white,
          // opacity: 0.2,
        },
        appNameContainer: {
          marginBottom: theme.spacing.xxl,
        },
        loaderContainer: {
          position: 'absolute',
          bottom: theme.spacing.xxxl,
          alignItems: 'center',
          justifyContent: 'center',
        },
      }),
    [theme.spacing, theme.borderRadius, theme.colors],
  );
  React.useEffect(() => {
    // Call onLoad callback when component mounts
    if (onLoad) {
      // Small delay to ensure smooth transition
      const timer = setTimeout(() => {
        onLoad();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [onLoad]);

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <LinearGradient
        colors={[theme.colors.primary, theme.colors.primaryDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.content}>
          {/* App Logo/Icon - Replace with your logo */}
          <View style={styles.logoContainer}>
            {/* You can replace this with an Image component */}
            {/* <View style={styles.logoPlaceholder} />
             */}
            <Image source={LOGO_IMAGE} style={styles.logoPlaceholder} />
          </View>

          {/* App Name */}
          <View style={styles.appNameContainer}>
            {/* Add your app name here if needed */}
          </View>

          {/* Loading Indicator */}
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color={theme.colors.white} />
          </View>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

export default SplashScreen;
