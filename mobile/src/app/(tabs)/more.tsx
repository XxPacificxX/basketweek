import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Platform, View } from 'react-native';
import { Band, Button, DayPicker, LinkRow, Page, Stepper, T, Toggle } from '@/components/ui';
import { DEFAULT_REMINDER, hourText, loadReminder, saveReminder, type Reminder } from '@/reminder';
import { useColors } from '@/theme';

export default function More() {
  const c = useColors();
  const [reminder, setReminder] = useState(DEFAULT_REMINDER);
  const [problem, setProblem] = useState<'blocked' | 'failed' | 'browser' | null>(null);
  useEffect(() => void loadReminder().then(setReminder), []);

  const change = async (changes: Partial<Reminder>) => {
    const next = { ...reminder, ...changes };
    setReminder(next);
    setProblem(null);
    // The browser preview has no phone notifications.
    if (Platform.OS === 'web') {
      setProblem(next.on ? 'browser' : null);
      return setReminder({ ...next, on: false });
    }
    try {
      if (await saveReminder(next)) return;
      setProblem('blocked');
    } catch {
      setProblem('failed');
    }
    setReminder({ ...next, on: false });
  };

  return (
    <Page
      top={
        <Band>
          <T kind="title" color={c.onHeader}>
            More
          </T>
        </Band>
      }
    >
      <T kind="heading">Weekly reminder</T>
      <Toggle label="Remind me to plan my week" on={reminder.on} onChange={(on) => change({ on })} />
      {reminder.on && (
        <>
          <DayPicker isOn={(day) => reminder.day === day} onPick={(day) => change({ day })} />
          <Stepper
            label="Time"
            value={hourText(reminder.hour)}
            canLower={reminder.hour > 0}
            canRaise={reminder.hour < 23}
            onStep={(by) => change({ hour: reminder.hour + by })}
          />
        </>
      )}
      {problem === 'blocked' && (
        <>
          <T kind="label">
            Notifications are off for Basketweek. Turn them on in your phone's settings, then try again.
          </T>
          <Button label="Open phone settings" onPress={() => Linking.openSettings()} />
        </>
      )}
      {problem === 'browser' && <T>Reminders work once the app is installed on your phone.</T>}
      {problem === 'failed' && <T kind="label">The reminder could not be set. Try again.</T>}

      <T kind="heading">About Basketweek</T>
      <View>
        <LinkRow label="How the numbers work" onPress={() => router.push('/about')} />
        <LinkRow label="Privacy and your data" onPress={() => router.push('/privacy')} />
      </View>
      <T kind="small">
        Basketweek gives general meal ideas, not medical advice. It is not a medical device and does not diagnose,
        treat, cure or prevent any medical condition. Always check food labels.
      </T>
      <T kind="small">Version {Constants.expoConfig?.version}</T>
    </Page>
  );
}
