// ./src/components/ChatBubble.js
import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';

export default function ChatBubble({ message, isSender }) {
  return (
    <View style={[styles.container, isSender ? styles.sender : styles.receiver]}>
      {message.image && (
        <Image source={{ uri: message.image }} style={styles.image} />
      )}
      {message.text && <Text style={[styles.text, isSender ? styles.senderText : styles.receiverText]}>{message.text}</Text>}
      <Text style={styles.time}>{message.time}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    maxWidth: '70%',
    marginVertical: 4,
    padding: 10,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  sender: {
    backgroundColor: '#6B46C1', // purple bubble
    alignSelf: 'flex-end',
  },
  receiver: {
    backgroundColor: '#2A1A3C', // dark purple bubble
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 16,
  },
  senderText: {
    color: '#fff',
  },
  receiverText: {
    color: '#E0E0E0',
  },
  time: {
    fontSize: 10,
    color: '#999',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  image: {
    width: 200,
    height: 150,
    borderRadius: 10,
    marginBottom: 5,
  },
});
