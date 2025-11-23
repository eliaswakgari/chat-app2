import React, { createContext, useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../services/firebase';
import LoadingSpinner from '../components/LoadingSpinner';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { AppState } from 'react-native';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [appState, setAppState] = useState(AppState.currentState);

  useEffect(() => {
    // Firebase Auth listener
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (currentUser) {
        // Set online when logged in
        await updateDoc(doc(db, 'users', currentUser.uid), {
          online: true,
        });
      }

      setLoading(false);
    });

    return () => unsubscribeAuth();
  }, []);

  // AppState listener to handle online/offline status
  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextAppState) => {
      if (!user) return;

      if (appState.match(/inactive|background/) && nextAppState === 'active') {
        // App came to foreground → set online
        await updateDoc(doc(db, 'users', user.uid), { online: true });
      } else if (nextAppState.match(/inactive|background/)) {
        // App goes to background → set offline and lastSeen
        await updateDoc(doc(db, 'users', user.uid), { 
          online: false,
          lastSeen: serverTimestamp()
        });
      }
      setAppState(nextAppState);
    });

    return () => subscription.remove();
  }, [appState, user]);

  const handleLogout = async () => {
    if (user) {
      await updateDoc(doc(db, 'users', user.uid), {
        online: false,
        lastSeen: serverTimestamp(),
      });
    }
    setUser(null);
    auth.signOut();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <AuthContext.Provider value={{ user, setUser, handleLogout }}>
      {children}
    </AuthContext.Provider>
  );
};
