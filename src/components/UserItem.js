import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Avatar from './Avatar';

export default function UserItem({ user, onPress }) {
  return (
    <TouchableOpacity style={styles.container} onPress={() => onPress(user)}>
      <Avatar uri={user.photoURL} />
      <View style={styles.info}>
        <Text style={styles.name}>{user.displayName}</Text>
        <Text style={styles.status}>{user.online ? 'Online' : 'Offline'}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 10,
    alignItems: 'center'
  },
  info: {
    marginLeft: 10
  },
  name: {
    fontWeight: 'bold'
  },
  status: {
    fontSize: 12,
    color: '#888'
  }
});
