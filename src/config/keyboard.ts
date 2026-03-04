import { KeyboardProvider } from 'react-native-keyboard-controller';

/**
 * Keyboard Configuration
 * Wrapper component to handle keyboard behavior across the app
 */

export { KeyboardProvider };

// Keyboard configuration constants
export const keyboardConfig = {
  // Default keyboard behavior
  enabled: true,
  // Adjust keyboard to avoid overlapping content
  adjustResize: true,
  // Enable smooth keyboard animations
  enableSmoothKeyboard: true,
};

export default keyboardConfig;
