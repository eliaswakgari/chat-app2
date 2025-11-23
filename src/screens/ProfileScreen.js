// ./src/screens/ProfileScreen.js
import React, { useContext } from 'react';
import { View, Text, Button, StyleSheet, Image, Alert } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../services/firebase';
import { AuthContext } from '../context/AuthContext';

export default function ProfileScreen({ navigation }) {
  const { user, setUser } = useContext(AuthContext);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      Alert.alert('Logout Error', error.message);
    }
  };

  return (
    <View style={styles.container}>
      {/* Profile Avatar */}
      {user.photoURL ? (
        <Image source={{ uri: user.photoURL }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.placeholder]} />
      )}

      {/* User Info */}
      <Text style={styles.name}>{user.displayName || 'Anonymous'}</Text>
      <Text style={styles.email}>{user.email}</Text>

      {/* Buttons */}
      <View style={styles.buttons}>
        <Button
          title="Edit Profile"
          onPress={() => navigation.navigate('EditProfile')}
          color="#007AFF"
        />
      </View>

      <View style={styles.buttons}>
        <Button title="Logout" onPress={handleLogout} color="red" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', padding: 20, backgroundColor: '#f2f2f2' },
  avatar: { width: 120, height: 120, borderRadius: 60, marginTop: 30 },
  placeholder: { backgroundColor: '#ccc' },
  name: { fontSize: 24, fontWeight: 'bold', marginTop: 20 },
  email: { fontSize: 16, color: 'gray', marginBottom: 30 },
  buttons: { width: '80%', marginVertical: 10 },
});
