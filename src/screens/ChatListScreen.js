// ./src/screens/ChatListScreen.js
import React, { useEffect, useState, useContext } from 'react';
import { View, FlatList, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../services/firebase';
import { AuthContext } from '../context/AuthContext';
import Avatar from '../components/Avatar';

export default function ChatListScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const [chats, setChats] = useState([]);

  useEffect(() => {
    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', user.uid),
      orderBy('lastUpdated', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setChats(data);
    });
    return unsubscribe;
  }, []);

  const renderItem = ({ item }) => {
    const otherUser = item.participantsInfo.find(u => u.id !== user.uid);
    return (
      <TouchableOpacity
        style={styles.chatItem}
        onPress={() => navigation.navigate('Chat', { chatId: item.id, userId: otherUser.id, userName: otherUser.displayName })}
      >
        <Avatar uri={otherUser.photoURL} online={otherUser.online} />
        <View style={{ marginLeft: 10, flex: 1 }}>
          <Text style={styles.name}>{otherUser.displayName}</Text>
          <Text style={styles.lastMsg} numberOfLines={1}>{item.lastMessage?.text || 'No messages yet'}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList data={chats} keyExtractor={item => item.id} renderItem={renderItem} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1A0033' },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 10,
    marginVertical: 6,
    backgroundColor: '#2A1A3C',
    borderRadius: 15,
  },
  name: { color: '#fff', fontSize: 16, fontWeight: '600' },
  lastMsg: { color: '#ccc', fontSize: 14, marginTop: 2 },
});
