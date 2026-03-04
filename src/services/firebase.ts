import { getApps } from '@react-native-firebase/app';
import {
  DataSnapshot,
  FirebaseDatabaseTypes,
  getDatabase,
  limitToLast,
  onChildAdded,
  query,
  ref,
} from '@react-native-firebase/database';

// Initialize Firebase if it hasn't been initialized yet
// React Native Firebase auto-initializes from GoogleService-Info.plist / google-services.json
// But we can check if it's ready
const isFirebaseReady = () => {
  try {
    return getApps().length > 0;
  } catch (error) {
    console.warn('Firebase apps check failed:', error);
    return false;
  }
};

// Explicitly use the URL from backend config to avoid region mismatch
const databaseUrl =
  'https://passve-default-rtdb.asia-southeast1.firebasedatabase.app';

// Initialize database with error handling
let db: FirebaseDatabaseTypes.Module | undefined;
try {
  db = getDatabase(undefined, databaseUrl);
} catch (error) {
  console.error('Failed to initialize Firebase Database:', error);
  // db will be undefined, which we'll handle in functions that use it
}

export const messagesRef = (transactionId: string) => {
  if (!db) {
    throw new Error('Firebase Database is not initialized');
  }
  return ref(db, `messages/${transactionId}`);
};

/**
 * Subscribe to new messages for a specific transaction
 * @param transactionId
 * @param callback Function to handle new message data
 * @returns Unsubscribe function
 */
export const subscribeToNewMessages = (
  transactionId: string,
  callback: (snapshot: DataSnapshot) => void,
) => {
  // Check if Firebase is ready before attempting to subscribe
  if (!isFirebaseReady() || !db) {
    console.warn('Firebase is not ready, subscription will not be set up');
    // Return a no-op unsubscribe function
    return () => {};
  }

  try {
    const messageQuery = query(messagesRef(transactionId), limitToLast(1));
    console.log('Firebase Apps:', getApps().length);
    console.log('Database URL:', databaseUrl);

    // Use onChildAdded from modular SDK (not .on())
    const unsubscribe = onChildAdded(
      messageQuery,
      snapshot => {
        try {
          callback(snapshot);
        } catch (error) {
          console.error('Firebase Subscribe callback error:', error);
        }
      },
      error => {
        console.error('Firebase Subscribe Error:', error);
      },
    );

    // onChildAdded returns the unsubscribe function directly
    return unsubscribe;
  } catch (error) {
    console.error('Error setting up Firebase subscription:', error);
    // Return a no-op function if subscription fails
    return () => {};
  }
};

export { db };
