import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ScrollView } from 'react-native';
import { auth, db } from '../firebaseConfig';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export default function ProfileScreen() {
  const user = auth.currentUser;
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUserData();
    registerForPushNotifications();
  }, []);

  const loadUserData = async () => {
    if (!user) return;
    try {
      const doc = await db.collection('users').doc(user.uid).get();
      if (doc.exists) {
        const data = doc.data();
        setPhone(data.phone || '');
        setAddress(data.address || '');
      }
    } catch (e) {
      console.log('Load user data error:', e);
    }
  };

  const registerForPushNotifications = async () => {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        console.log('Notification permission denied');
        return;
      }
      
      const tokenObj = await Notifications.getExpoPushTokenAsync();
      const token = tokenObj.data || tokenObj;
      console.log('Expo Push Token:', token);
      
      if (user) {
        await db.collection('users').doc(user.uid).set(
          { expoPushToken: token },
          { merge: true }
        );
      }
    } catch (e) {
      console.log('Push notification error:', e);
    }
  };

  const handleUpdate = async () => {
    if (!user) return;
    setLoading(true);
    try {
      if (email !== user.email) {
        await user.updateEmail(email);
      }
      
      if (password) {
        await user.updatePassword(password);
        setPassword('');
      }

      await db.collection('users').doc(user.uid).set(
        {
          phone,
          address,
          updatedAt: new Date(),
        },
        { merge: true }
      );

      Alert.alert('Thành công', 'Cập nhật thông tin thành công!');
    } catch (e) {
      Alert.alert('Lỗi', e.message || 'Không thể cập nhật thông tin');
    } finally {
      setLoading(false);
    }
  };

  const handleTestNotification = async () => {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Test Notification',
          body: 'Đây là thông báo thử nghiệm!',
        },
        trigger: null,
      });
      Alert.alert('Thành công', 'Đã gửi thông báo thử nghiệm!');
    } catch (e) {
      Alert.alert('Lỗi', 'Không thể gửi thông báo');
    }
  };

  const handleLogout = async () => {
    try {
      await auth.signOut();
    } catch (e) {
      console.log('Logout error:', e);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Xin chào, {user?.email}</Text>
      
      <Text style={styles.label}>Email:</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      
      <Text style={styles.label}>Số điện thoại:</Text>
      <TextInput
        style={styles.input}
        placeholder="Số điện thoại"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
      />
      
      <Text style={styles.label}>Địa chỉ:</Text>
      <TextInput
        style={styles.input}
        placeholder="Địa chỉ"
        value={address}
        onChangeText={setAddress}
      />
      
      <Text style={styles.label}>Mật khẩu mới (để trống nếu không đổi):</Text>
      <TextInput
        style={styles.input}
        placeholder="Mật khẩu mới"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      
      <View style={{ marginTop: 10 }}>
        <Button 
          title={loading ? 'Đang cập nhật...' : 'Cập nhật thông tin'} 
          onPress={handleUpdate}
          disabled={loading}
        />
      </View>
      <View style={{ height: 15 }} />
      <Button 
        title="Test Notification" 
        onPress={handleTestNotification}
        color="#17a2b8"
      />
      <View style={{ height: 15 }} />
      <Button 
        title="Đăng xuất" 
        onPress={handleLogout}
        color="#dc3545"
      />
      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 40,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 10,
    marginBottom: 5,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    marginBottom: 10,
    borderRadius: 5,
    fontSize: 16,
  },
});

