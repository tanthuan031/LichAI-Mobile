/**
 * @format
 */

import 'react-native-reanimated';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

// Import reanimated config early
import './src/config/reanimated';
// Import i18n config early
import './src/config/i18n';

AppRegistry.registerComponent(appName, () => App);
