import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, View } from 'react-native';
import { DAYS } from '@shared/lib/recipes';
import { Band, Button, Check, Chip, Chips, Page, Stepper, T } from '@/components/ui';
import { DEFAULT_REMINDER, hourText, loadReminder, saveReminder, type Reminder } from '@/reminder';
import { useColors } from '@/theme';

export default function More() {
  const c = useColors();
  const [reminder, setReminder] = useState(DEFAULT_REMINDER);
  const [problem, setProblem] = useState<'blocked' | 'failed' | null>(null);
  useEffect(() => void loadReminder().then(setReminder), []);

  const change = async (changes: Partial<Reminder>) => {
    const next = { ...reminder, ...changes };
    setReminder(next);
    setProblem(null);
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
      <Check label="Remind me to plan my week" checked={reminder.on} onChange={(on) => change({ on })} />
      {reminder.on && (
        <>
          <Chips>
            {DAYS.map((name, day) => (
              <Chip
                key={name}
                label={name.slice(0, 3)}
                hint={name}
                on={reminder.day === day}
                onPress={() => change({ day })}
              />
            ))}
          </Chips>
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
      {problem === 'failed' && <T kind="label">The reminder could not be set. Try again.</T>}

      <T kind="heading">About Basketweek</T>
      <View style={{ gap: 8 }}>
        <Button label="How the numbers work" onPress={() => router.push('/about')} />
        <Button label="Privacy and your data" onPress={() => router.push('/privacy')} />
      </View>
      <T kind="small">
        Basketweek gives general meal ideas, not medical advice. It is not a medical device and does not diagnose,
        treat, cure or prevent any medical condition. Always check food labels.
      </T>
      <T kind="small">Version {Constants.expoConfig?.version}</T>
    </Page>
  );
}
