import { useTheme, useTranslation } from '@hooks';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import type { NativeStackNavigationOptions } from '@react-navigation/native-stack';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppStore } from '@stores/appStore';
import { theme as themeConfig } from '@config/theme';
import {
  House,
  ListOrdered,
  Settings,
  Sparkles,
  MoonStar,
} from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';
import type { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { BottomSheetScreen } from '@screens/BottomSheetScreen';
import { useDeviceStore } from '@stores/deviceStore';
import { tarotService } from '@services';

// Auth Screens
import { LoginScreen, RegisterScreen } from '@screens/Auth';

// Main Screens
import { createTabBarIcon } from '@components';
import DailyScreen from '@screens/Daily/daily.screen';
import CalendarScreen from '@screens/Calendar/calendar.screen';
import AIFeaturesScreen from '@screens/AIFeatures/ai-features.screen';
import SettingsScreen from '@screens/Settings/setting.screen';
import TarotScreen from '@screens/Tarot/tarot.screen';
import TarotHistoryScreen from '@screens/Tarot/tarot-history.screen';
import ChatScreen from '@screens/Chat/chat.screen';
import SubscriptionScreen from '@screens/Subscription/subscription.screen';
import PaymentScreen from '@screens/Payment/payment.screen';
import PaymentHistoryScreen from '@screens/PaymentHistory/payment-history.screen';
import ProfileScreen from '@screens/Profile';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/** Wrapper that runs merge anonymous tarot history when user logs in. */
function MergeTarotHistoryOnLogin({ children }: { children: React.ReactNode }) {
  const user = useAppStore(s => s.user);
  const getOrCreateDeviceId = useDeviceStore(s => s.getOrCreateDeviceId);
  const mergedRef = useRef(false);

  useEffect(() => {
    if (!user?._id || mergedRef.current) return;
    mergedRef.current = true;
    const deviceId = getOrCreateDeviceId();
    tarotService.mergeAnonymousHistory(deviceId).catch(() => {});
  }, [user?._id, getOrCreateDeviceId]);

  return <>{children}</>;
}

/**
 * Main Tab Navigator - 4 tabs
 * 1. HomeTab: Trang chủ - Show các vé đang public
 * 2. MyPostsTab: Vé của tôi - Quản lý posts đã đăng
 * 3. ChatTab: Chat - Quản lý các cuộc message (MyTransactions)
 * 4. SettingsTab: Cài đặt - Settings và profile
 */

function MainTabs() {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          borderTopWidth: 0,
          paddingBottom: 8,
          paddingTop: 8,
          height: 100,
          backgroundColor: colors.backgroundSecondary,
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: -1,
          },
          shadowOpacity: 0.1,
          shadowRadius: 3,
          elevation: 5,
        },
      }}
    >
      <Tab.Screen
        name="DailyTab"
        component={DailyScreen}
        options={{
          tabBarLabel: t('calendar.today'),
          tabBarIcon: ({ focused, color, size }) =>
            createTabBarIcon(House, focused, size, color, color),
        }}
      />
      <Tab.Screen
        name="CalendarTab"
        component={CalendarScreen}
        options={{
          tabBarLabel: t('calendar.title'),
          tabBarIcon: ({ focused, color, size }) =>
            createTabBarIcon(ListOrdered, focused, size, color, color),
        }}
      />

      <Tab.Screen
        name="AIFeaturesTab"
        component={ChatScreen}
        options={{
          tabBarLabel: t('calendar.ai_features'),
          tabBarIcon: ({ focused, color, size }) =>
            createTabBarIcon(Sparkles, focused, size, color, color),
        }}
      />
      <Tab.Screen
        name="Tarot"
        component={TarotScreen}
        options={{
          tabBarLabel: t('tarot.title'),
          tabBarIcon: ({ focused, color, size }) =>
            createTabBarIcon(MoonStar, focused, size, color, color),
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{
          tabBarLabel: t('settings.title'),
          tabBarIcon: ({ focused, color, size }) =>
            createTabBarIcon(Settings, focused, size, color, color),
        }}
      />
    </Tab.Navigator>
  );
}

/**
 * Auth Stack Navigator
 */
function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

/**
 * Common stack screen options
 */
const commonStackOptions = (
  title: string,
  headerShown = true,
): NativeStackNavigationOptions => ({
  headerShown: headerShown,
  title: title,
  headerBackTitle: 'Quay lại',
});

/**
 * Root Navigator
 * Automatically adapts to theme changes and handles auth state
 */
export function AppNavigator() {
  const { navigationTheme, colors } = useTheme();
  const user = useAppStore(state => state.user);
  const backgroundImage = useAppStore(state => state.backgroundImage);
  const isDarkMode = useAppStore(state => state.isDarkMode);
  const { t } = useTranslation();

  // Có background image: mọi màn transparent để thấy ảnh nền; tắt vuốt back để tránh đè/lag.
  // Không có background image: nền opaque + cho phép vuốt back.
  const opaqueBackground = isDarkMode
    ? themeConfig.darkColors.background
    : themeConfig.colors.background;
  const defaultContentStyle = backgroundImage
    ? { backgroundColor: 'transparent' as const }
    : { backgroundColor: opaqueBackground };

  return (
    <NavigationContainer theme={navigationTheme}>
      <MergeTarotHistoryOnLogin>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
            contentStyle: defaultContentStyle,
            animation: backgroundImage ? 'none' : 'default',
            freezeOnBlur: true,
            gestureEnabled: !backgroundImage,
            fullScreenGestureEnabled: !backgroundImage,
          }}
        >
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{
              ...commonStackOptions(t('auth.login_title'), true),
              headerBackTitle: t('common.back'),
            }}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{
              ...commonStackOptions(t('auth.register_title'), true),
              headerBackTitle: t('common.back'),
            }}
          />
          <Stack.Screen
            name="EditProfile"
            component={ProfileScreen as React.ComponentType<any>}
            options={commonStackOptions('EditProfile')}
          />
          <Stack.Screen
            name="TarotHistory"
            component={TarotHistoryScreen as React.ComponentType<any>}
            options={commonStackOptions('Lịch sử Tarot')}
          />
          <Stack.Screen
            name="Subscription"
            component={SubscriptionScreen as React.ComponentType<any>}
            options={commonStackOptions(t('subscription.title'))}
          />
          <Stack.Screen
            name="Payment"
            component={PaymentScreen as React.ComponentType<any>}
            options={commonStackOptions(t('subscription.payment_title'))}
          />
          <Stack.Screen
            name="PaymentHistory"
            component={PaymentHistoryScreen as React.ComponentType<any>}
            options={commonStackOptions(t('subscription.payment_history'))}
          />

          {/* Bottom Sheet Screen Default Not DELETE */}
          <Stack.Screen
            name="BottomSheetScreen"
            component={BottomSheetScreen}
            options={{
              presentation: 'transparentModal',
              animation: 'slide_from_bottom',
              animationDuration: 300,
              headerShown: false,
              contentStyle: {
                backgroundColor: 'transparent',
              },
              gestureEnabled: true,
              gestureDirection: 'vertical',
              freezeOnBlur: false,
              animationTypeForReplace: 'push',
            }}
          />
        </Stack.Navigator>
      </MergeTarotHistoryOnLogin>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({});
