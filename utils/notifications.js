import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function registerForPushNotificationsAsync() {
  let token = null;

  if (!Device.isDevice) {
    console.log('⚠️ Must use physical device for Push Notifications');
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  
  if (finalStatus !== 'granted') {
    console.log('Push notification permission denied');
    return null;
  }

  if (Platform.OS === 'android') {
    try {
      const deviceToken = await Notifications.getDevicePushTokenAsync();
      token = deviceToken?.data ?? null;
      if (token) {
        console.log('FCM token:', token);
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#FF231F7C',
        });
        return token;
      }
    } catch (e) {
      console.log('Failed to get FCM token, trying Expo token:', e?.message);
    }
  }

  try {
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: Constants.expoConfig?.extra?.eas?.projectId
    });
    token = tokenData.data;
    console.log('Expo Push Token:', token);
  } catch (error) {
    console.log('Failed to get Expo Push Token:', error.message);
    return null;
  }

  return token;
}

export async function sendTestNotification() {
  const { status } = await Notifications.getPermissionsAsync();
  
  if (status !== 'granted') {
    console.log('No notification permission');
    return false;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '🔔 Test Notification',
      body: 'This is a test notification from your app!',
      sound: true,
      data: { type: 'test' },
    },
    trigger: null,
  });

  console.log('Test notification sent');
  return true;
}

