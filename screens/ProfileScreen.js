import React, { useEffect, useState } from 'react';
import { View, TextInput, Button, StyleSheet, Text, Alert, ScrollView } from 'react-native';
import { updateEmail, updatePassword, updateProfile, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDb } from '../firebaseConfig';
import { sendTestNotification, getCurrentPushToken } from '../utils/notifications';

export default function ProfileScreen() {
  const auth = getFirebaseAuth();
  const user = auth.currentUser;
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [pushToken, setPushToken] = useState(null);
  const [tokenType, setTokenType] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) return;
      const ref = doc(getFirebaseDb(), 'users', user.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        setDisplayName(data.displayName ?? user.displayName ?? '');
        setEmail(data.email ?? user.email ?? '');
        setPhoneNumber(data.phoneNumber ?? '');
        setAddress(data.address ?? '');
      }
    };
    loadProfile();
  }, [user]);

  const onSave = async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (displayName !== user.displayName) {
        await updateProfile(user, { displayName });
      }
      if (email && email !== user.email) {
        await updateEmail(user, email.trim());
      }
      if (newPassword) {
        await updatePassword(user, newPassword);
        setNewPassword('');
      }
      
      await setDoc(
        doc(getFirebaseDb(), 'users', user.uid),
        {
          uid: user.uid,
          email: email || user.email,
          displayName: displayName || null,
          phoneNumber: phoneNumber || null,
          address: address || null,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      
      await user.reload();
      
      Alert.alert('Success', 'Profile updated successfully');
    } catch (e) {
      Alert.alert('Update failed', e.message ?? String(e));
    } finally {
      setLoading(false);
    }
  };

  const onLogout = async () => {
    await signOut(auth);
  };

  const onTestNotification = async () => {
    const success = await sendTestNotification();
    if (success) {
      Alert.alert('Success', 'Test notification sent!');
    } else {
      Alert.alert('Error', 'Please enable notifications');
    }
  };

  const copyTokenToClipboard = () => {
    if (pushToken) {
      Clipboard.setString(pushToken);
      Alert.alert('Copied!', 'FCM token copied to clipboard');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Profile</Text>
      <TextInput 
        style={styles.input} 
        placeholder="Display name" 
        value={displayName} 
        onChangeText={setDisplayName} 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Email" 
        value={email} 
        onChangeText={setEmail} 
        autoCapitalize="none" 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Phone number" 
        value={phoneNumber} 
        onChangeText={setPhoneNumber} 
        keyboardType="phone-pad" 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Address" 
        value={address} 
        onChangeText={setAddress} 
      />
      <TextInput 
        style={styles.input} 
        placeholder="New password (leave empty to keep current)" 
        value={newPassword} 
        onChangeText={setNewPassword} 
        secureTextEntry 
      />
      <Button 
        title={loading ? 'Saving...' : 'Save changes'} 
        onPress={onSave} 
        disabled={loading} 
      />
      <View style={{ height: 16 }} />
      <Button 
        title="🔔 Test Notification" 
        onPress={onTestNotification} 
        color="#5cb85c" 
      />
      <View style={{ height: 16 }} />
      <Button 
        title="Logout" 
        onPress={onLogout} 
        color="#d9534f" 
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 28,
    marginBottom: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
});

