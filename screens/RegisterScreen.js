import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import { auth, db } from '../firebaseConfig';

export default function RegisterScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!email || !password) {
      Alert.alert('Lỗi', 'Vui lòng nhập email và mật khẩu');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Lỗi', 'Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    setLoading(true);
    try {
      const cred = await auth.createUserWithEmailAndPassword(email, password);
      await db.collection('users').doc(cred.user.uid).set({
        uid: cred.user.uid,
        email: cred.user.email,
        phone: '',
        address: '',
        createdAt: new Date(),
      });
      Alert.alert('Thành công', 'Đăng ký thành công!');
    } catch (e) {
      let message = e.message;
      if (e.code === 'auth/email-already-in-use') {
        message = 'Email đã được sử dụng';
      } else if (e.code === 'auth/invalid-email') {
        message = 'Email không hợp lệ';
      }
      Alert.alert('Lỗi đăng ký', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Đăng ký tài khoản</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Mật khẩu (tối thiểu 6 ký tự)"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Button 
        title={loading ? 'Đang đăng ký...' : 'Đăng ký'} 
        onPress={handleRegister} 
        disabled={loading}
      />
      <View style={{ height: 10 }} />
      <Button 
        title="Đã có tài khoản? Đăng nhập" 
        onPress={() => navigation.goBack()}
        color="#6c757d"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    marginVertical: 8,
    borderRadius: 5,
    fontSize: 16,
  },
});

