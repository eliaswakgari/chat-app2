import React, { useState, useContext } from 'react';
import { View, TextInput, Button, StyleSheet, Alert, Image, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { AuthContext } from '../context/AuthContext';
import { auth, db, storage } from '../services/firebase';
import { updateProfile } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export default function EditProfileScreen({ navigation }) {
  const { user, setUser } = useContext(AuthContext);
  const [name, setName] = useState(user.displayName || '');
  const [uploading, setUploading] = useState(false);
  const [imageUri, setImageUri] = useState(user.photoURL || null);

  // Pick profile image
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Camera roll permission is required to update profile image.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaType.Images, // ✅ Updated
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setImageUri(uri);
    }
  };

  // Upload image to Firebase Storage
  const uploadProfileImage = async () => {
    if (!imageUri) return user.photoURL || null;
    setUploading(true);
    try {
      const response = await fetch(imageUri);
      const blob = await response.blob();
      const storageRef = ref(storage, `profileImages/${user.uid}/profile.jpg`);
      await uploadBytes(storageRef, blob);
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
    } catch (error) {
      Alert.alert('Upload Error', error.message);
      return null;
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Display name cannot be empty');
      return;
    }

    try {
      setUploading(true);
      const photoURL = await uploadProfileImage();

      // Update Firebase Auth
      await updateProfile(user, { displayName: name, photoURL: photoURL || user.photoURL });

      // Update Firestore
      await updateDoc(doc(db, 'users', user.uid), {
        displayName: name,
        photoURL: photoURL || user.photoURL,
      });

      // Update context
      setUser({ ...user, displayName: name, photoURL: photoURL || user.photoURL });

      Alert.alert('Success', 'Profile updated successfully!');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Update Error', error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={pickImage} style={styles.avatarContainer}>
        <Image
          source={imageUri ? { uri: imageUri } : require('../../assets/default-avatar.png')}
          style={styles.avatar}
        />
        <Text style={styles.changePhoto}>Change Profile Photo</Text>
      </TouchableOpacity>

      <Text style={styles.label}>Display Name</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Enter your display name"
      />

      <Text style={styles.label}>Email</Text>
      <TextInput style={[styles.input, { backgroundColor: '#f2f2f2' }]} value={user.email} editable={false} />

      <View style={styles.buttonContainer}>
        {uploading ? (
          <ActivityIndicator size="large" color="#007AFF" />
        ) : (
          <Button title="Save Changes" onPress={handleSave} color="#007AFF" />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  avatarContainer: { alignItems: 'center', marginBottom: 30 },
  avatar: { width: 120, height: 120, borderRadius: 60, borderWidth: 2, borderColor: '#007AFF' },
  changePhoto: { color: '#007AFF', marginTop: 10, fontWeight: '600' },
  label: { fontSize: 16, fontWeight: '600', marginBottom: 5 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 10, padding: 12, marginBottom: 20 },
  buttonContainer: { marginTop: 20 },
});
