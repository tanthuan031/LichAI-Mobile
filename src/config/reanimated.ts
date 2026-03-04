import 'react-native-reanimated';
import { enableScreens } from 'react-native-screens';

/**
 * Reanimated Configuration
 * This file should be imported at the top of your entry point (index.js)
 * to ensure Reanimated is properly configured for the entire app
 */

// Enable native screens for better performance
enableScreens();

// Reanimated configuration
// The babel plugin handles most of the configuration automatically
// This file ensures Reanimated is initialized early in the app lifecycle

export const reanimatedConfig = {
  // Default configuration
  // You can add custom worklets or shared values here if needed
};

export default reanimatedConfig;
