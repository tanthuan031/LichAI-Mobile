import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18n from '@config/i18n';
import { User } from '@types';

/**
 * App Store
 * Global state management using Zustand
 * This is a sample store - customize based on your needs
 */

export type Language = 'en' | 'vi';

interface AppState {
  // Theme
  isDarkMode: boolean;
  toggleTheme: () => void;

  // Language
  language: Language;
  setLanguage: (lang: Language) => void;

  // User
  user: User | null;
  setUser: (user: User) => void;
  clearUser: () => void;

  // App state
  isInitialized: boolean;
  setInitialized: (value: boolean) => void;

  // Notifications
  notificationBadge: number;
  setNotificationBadge: (count: number) => void;

  // Customization
  primaryColor: string;
  setPrimaryColor: (color: string) => void;
  backgroundImage: string | number | null;
  setBackgroundImage: (image: string | number | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    set => ({
      // Theme
      isDarkMode: false,
      toggleTheme: () => set(state => ({ isDarkMode: !state.isDarkMode })),

      // Language
      language: 'vi' as Language,
      setLanguage: (lang: Language) => {
        i18n.changeLanguage(lang);
        set({ language: lang });
      },

      // User
      user: null,
      setUser: user => set({ user }),
      clearUser: () => set({ user: null }),

      // App state
      isInitialized: false,
      setInitialized: value => set({ isInitialized: value }),

      // Notifications
      notificationBadge: 0,
      setNotificationBadge: count => set({ notificationBadge: count }),

      // Customization
      primaryColor: '#EF4444', // Modern primary teal
      setPrimaryColor: color => set({ primaryColor: color }),
      backgroundImage: null,
      setBackgroundImage: image => set({ backgroundImage: image }),
    }),
    {
      name: 'app-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        isDarkMode: state.isDarkMode,
        user: state.user,
        language: state.language,
        primaryColor: state.primaryColor,
        backgroundImage: state.backgroundImage,
      }),
      onRehydrateStorage: () => state => {
        // Initialize i18n with stored language on rehydrate
        if (state?.language) {
          i18n.changeLanguage(state.language);
        }
      },
    },
  ),
);
