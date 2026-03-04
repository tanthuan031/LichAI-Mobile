/**
 * React Native App
 * Complete template with all features configured
 *
 * @format
 */

import AppLayout from '@components/AppLayout';
import { Loading, Toast } from '@components';
import { AppNavigator } from '@navigation/AppNavigator';
import SplashScreenComponent from '@screens/SplashScreen';
import { useAppStore } from '@stores/appStore';
import React, { useCallback, useEffect, useState } from 'react';
import { StatusBar, StyleSheet, View } from 'react-native';
import SplashScreenNative from 'react-native-splash-screen';
import auth from '@react-native-firebase/auth';
import database from '@react-native-firebase/database';
import theme from '@config/theme';
import { requestNotificationPermission, ensureEventChannel } from '@services';

function App() {
  const setInitialized = useAppStore(state => state.setInitialized);
  const [loading, setLoading] = useState(true);
  const [documentLoaded, setDocumentLoaded] = useState(false);
  const [showDocument, setShowDocument] = useState(false);
  const [dataReady, setDataReady] = useState(false);

  // Initialize app
  const initApp = useCallback(async () => {
    try {
      // Xin quyền thông báo và tạo channel cho nhắc sự kiện (local notifications)
      await requestNotificationPermission();
      await ensureEventChannel();

      // Add any initialization logic here
      // e.g., check auth, load user data, API calls, etc.

      // Simulate initialization tasks
      await new Promise<void>(resolve => setTimeout(resolve, 1500));

      // Hide native splash screen
      SplashScreenNative.hide();

      setDataReady(true);
      setLoading(false);
      setInitialized(true);
    } catch (error) {
      console.error('App initialization error:', error);
      SplashScreenNative.hide();
      setLoading(false);
      setDataReady(true);
      setInitialized(true);
    }
  }, [setInitialized]);

  const onDocumentLoad = useCallback(() => {
    setDocumentLoaded(true);
  }, []);

  const onSplashScreenLoad = useCallback(() => {
    setShowDocument(true);
  }, []);

  useEffect(() => {
    initApp();
  }, [initApp]);

  const showSplash = loading || !documentLoaded;

  return (
    <AppLayout>
      <StatusBar
        barStyle="light-content"
        backgroundColor={theme.colors.background}
      />
      {showSplash && <SplashScreenComponent onLoad={onSplashScreenLoad} />}

      {showDocument && dataReady && (
        <View style={styles.content} onLayout={onDocumentLoad}>
          <AppNavigator />
        </View>
      )}

      {/* Global Loading */}
      <Loading />

      {/* Global Toast */}
      <Toast />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
});

export default App;
