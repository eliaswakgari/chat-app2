import React, { useState, useEffect, useContext } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { db } from '../services/firebase';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { AuthContext } from '../context/AuthContext';
import moment from 'moment';

export default function HomeScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const [chats, setChats] = useState([]);

  useEffect(() => {
    const chatsRef = collection(db, 'chats');
    const q = query(chatsRef, orderBy('updatedAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chatData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setChats(chatData);
    });

    return () => unsubscribe();
  }, []);

  const renderItem = ({ item }) => {
    // Find the chat partner
    const partner = item.participants.find(p => p.uid !== user.uid);

    return (
      <TouchableOpacity
        style={styles.chatContainer}
        onPress={() => navigation.navigate('Chat', { chatId: item.id, partner })}
      >
        <View style={styles.avatarContainer}>
          <Image
            source={partner.photoURL ? { uri: partner.photoURL } : require('../../assets/default-avatar.png')}
            style={styles.avatar}
          />
          {partner.online && <View style={styles.onlineIndicator} />}
        </View>
        <View style={styles.textContainer}>
          <View style={styles.row}>
            <Text style={styles.name}>{partner.displayName}</Text>
            <Text style={styles.time}>
              {item.lastMessage?.createdAt ? moment(item.lastMessage.createdAt.toDate()).fromNow() : ''}
            </Text>
          </View>
          <Text style={styles.message} numberOfLines={1}>
            {item.lastMessage?.text || 'No messages yet'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {chats.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No chats yet. Start a conversation!</Text>
        </View>
      ) : (
        <FlatList
          data={chats}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingVertical: 10 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  chatContainer: { flexDirection: 'row', padding: 15, borderBottomWidth: 1, borderBottomColor: '#f2f2f2', alignItems: 'center' },
  avatarContainer: { position: 'relative' },
  avatar: { width: 60, height: 60, borderRadius: 30 },
  onlineIndicator: { width: 15, height: 15, borderRadius: 7.5, backgroundColor: '#4cd137', position: 'absolute', bottom: 0, right: 0, borderWidth: 2, borderColor: '#fff' },
  textContainer: { flex: 1, marginLeft: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { fontSize: 16, fontWeight: '600' },
  time: { fontSize: 12, color: 'gray' },
  message: { fontSize: 14, color: 'gray', marginTop: 3 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: 'gray', fontSize: 16 },
});
