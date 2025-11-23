import React, { createContext, useState, useEffect, useContext } from 'react';
import { db } from '../services/firebase';
import { AuthContext } from './AuthContext';
import { doc, onSnapshot, updateDoc, serverTimestamp } from 'firebase/firestore';

export const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [typingUsers, setTypingUsers] = useState({});
  const [onlineStatus, setOnlineStatus] = useState({});

  useEffect(() => {
    if (!user) return;

    // Listen for other users' online status
    const unsubscribeOnline = onSnapshot(
      doc(db, 'users', user.uid),
      (snapshot) => {
        if (snapshot.exists()) {
          setOnlineStatus((prev) => ({ ...prev, [user.uid]: snapshot.data().online }));
        }
      }
    );

    return () => {
      unsubscribeOnline();
    };
  }, [user]);

  const setTyping = async (chatId, isTyping) => {
    const typingRef = doc(db, 'chats', chatId);
    await updateDoc(typingRef, { [`typing.${user.uid}`]: isTyping });
  };

  return (
    <ChatContext.Provider value={{ typingUsers, setTyping, onlineStatus }}>
      {children}
    </ChatContext.Provider>
  );
};
