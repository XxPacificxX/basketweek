import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export interface Reminder {
  on: boolean;
  /** 0 is Monday, as in the week plan. */
  day: number;
  hour: number;
}

const KEY = 'basketweek-reminder';
const CHANNEL = 'weekly';
export const DEFAULT_REMINDER: Reminder = { on: false, day: 6, hour: 10 };

export const loadReminder = async (): Promise<Reminder> => {
  try {
    const saved = { ...DEFAULT_REMINDER, ...JSON.parse((await AsyncStorage.getItem(KEY)) ?? '{}') };
    // Permission can be taken away in the phone's settings after the reminder was set.
    return { ...saved, on: saved.on && (await Notifications.getPermissionsAsync()).granted };
  } catch {
    return DEFAULT_REMINDER;
  }
};

/** Schedules the reminder on the phone itself. Returns false when the person has not allowed notifications. */
export const saveReminder = async (reminder: Reminder): Promise<boolean> => {
  if (reminder.on) {
    if (Platform.OS === 'android')
      await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: 'Weekly planning reminder',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    if (!(await Notifications.requestPermissionsAsync()).granted) return false;
  }
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (reminder.on)
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Plan your week', body: 'Pick your meals and get your shopping list ready.' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        channelId: CHANNEL,
        weekday: ((reminder.day + 1) % 7) + 1, // Expo counts from 1, starting on Sunday.
        hour: reminder.hour,
        minute: 0,
      },
    });
  await AsyncStorage.setItem(KEY, JSON.stringify(reminder));
  return true;
};

export const hourText = (hour: number) => `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;
