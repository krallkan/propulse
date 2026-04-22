import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function registerForPushNotifications(): Promise<string | null> {
  if (!Device.isDevice) return null;

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('matches', {
      name: 'Match Alerts',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#abd600',
      sound: 'default',
    });
  }

  const token = (await Notifications.getExpoPushTokenAsync()).data;
  await AsyncStorage.setItem('pushToken', token);
  return token;
}

export async function scheduleMatchAlert(matchId: number, homeTeam: string, awayTeam: string, utcDate: string) {
  const matchTime = new Date(utcDate);
  const alertTime = new Date(matchTime.getTime() - 15 * 60 * 1000); // 15 dk önce

  if (alertTime <= new Date()) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: '⚽ Match Starting Soon',
      body: `${homeTeam} vs ${awayTeam} starts in 15 minutes`,
      data: { matchId },
      sound: 'default',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: alertTime,
      channelId: 'matches',
    },
  });
}

export async function sendLocalNotification(title: string, body: string, data?: any) {
  await Notifications.scheduleNotificationAsync({
    content: { title, body, data, sound: 'default' },
    trigger: null,
  });
}

export async function cancelMatchAlert(matchId: number) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const n of scheduled) {
    if (n.content.data?.matchId === matchId) {
      await Notifications.cancelScheduledNotificationAsync(n.identifier);
    }
  }
}
