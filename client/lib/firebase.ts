import { initializeApp } from "firebase/app";
import { getAuth, initializeAuth, getReactNativePersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "AIzaSyAzBFtaDLJgIjsp0KphXS8yYiwAX7Mmutc",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "meetups-705ba.firebaseapp.com",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "meetups-705ba",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "meetups-705ba.firebasestorage.app",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "949565280720",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "1:949565280720:web:3a10b39e758b48cdcaa9d5",
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-JTQTYTRKH7",
};

const app = initializeApp(firebaseConfig);

// Initialize auth with proper persistence for React Native
let auth;
try {
  if (Platform.OS === 'web') {
    auth = getAuth(app);
  } else {
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage)
    });
  }
} catch (error) {
  // If auth is already initialized, get the existing instance
  console.log('Auth already initialized, getting existing instance');
  auth = getAuth(app);
}

export { auth };
export const db = getFirestore(app);

// Add connection test
console.log('Firebase initialized:', {
  authDomain: firebaseConfig.authDomain,
  projectId: firebaseConfig.projectId,
  platform: Platform.OS
});
