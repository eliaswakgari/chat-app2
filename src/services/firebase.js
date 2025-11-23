import { initializeApp, getApps } from "firebase/app";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyDEX6JRnXHOrqrWB9QLs0OCfSNCT94FvJE",
  authDomain: "elias-chat-app.firebaseapp.com",
  projectId: "elias-chat-app",
  storageBucket: "elias-chat-app.firebasestorage.app",
  messagingSenderId: "212485860688",
  appId: "1:212485860688:web:a686445a56b21043179055"
};

// Initialize Firebase app only if not initialized
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Auth with AsyncStorage persistence
export const auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });

// Firestore and Storage
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
