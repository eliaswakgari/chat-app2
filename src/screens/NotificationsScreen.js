// ./src/screens/NotificationsScreen.js
import React, { useEffect, useState } from 'react';
import { View, FlatList, Text, StyleSheet } from 'react-native';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../services/firebase';

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, snapshot => {
      setNotifications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return unsubscribe;
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.notifItem}>
      <Text style={styles.text}>{item.text}</Text>
      <Text style={styles.time}>{item.createdAt?.toDate().toLocaleTimeString()}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList data={notifications} keyExtractor={item => item.id} renderItem={renderItem} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A0033', padding: 10 },
  notifItem: { backgroundColor: '#2A1A3C', padding: 12, borderRadius: 12, marginBottom: 8 },
  text: { color: '#fff', fontSize: 15 },
  time: { color: '#ccc', fontSize: 12, marginTop: 4, textAlign: 'right' },
});
