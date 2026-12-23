import { useState } from 'react';
import { Linking, View } from 'react-native';
import { Button, Page, T, styles } from '@/components/ui';
import { DEFAULT_REMINDER, saveReminder } from '@/reminder';
import { eraseAll } from '@/store';

export default function Privacy() {
  const [step, setStep] = useState<'start' | 'confirm' | 'done'>('start');
  return (
    <Page>
      <T>
        Your plan stays on your phone. Basketweek has no accounts, no ads and no tracking. It works offline, except to
        look up a new barcode.
      </T>
      <T kind="heading">What is saved</T>
      <T>
        The app saves your meals, calorie target, foods to avoid, favorites, shopping list, reminder, food log, the
        products you logged and any prices you enter. The food log keeps the last month. This is never sent to us. It is
        not included in phone backups and does not move to your other devices. Deleting the app removes it.
      </T>
      <T kind="heading">What others can see</T>
      <T>
        If you open a store link, that store sees the item you looked up. If you open a recipe video, YouTube receives
        your internet address and handles it under Google's privacy policy. Nothing is sent to either until you tap. If
        you share your list, it goes to the app or person you choose.
      </T>
      <T>
        When you look up a barcode, the app asks our website for a list of thousands of foods whose barcodes end in the
        same two digits, then finds yours on your phone. The company that hosts the website can see your internet
        address and that list, but not which food you scanned.
      </T>
      <Button
        label="Google's privacy policy"
        accessibilityRole="link"
        onPress={() => Linking.openURL('https://policies.google.com/privacy')}
      />
      <T kind="heading">Camera</T>
      <T>The camera is used only while you scan a barcode. No photo is taken, saved or sent.</T>
      <T kind="heading">Notifications</T>
      <T>The weekly reminder is off unless you turn it on. It is set on your phone and does not use a server.</T>
      <T kind="heading">Erase your data</T>
      {step === 'start' && <Button label="Erase my data" onPress={() => setStep('confirm')} />}
      {step === 'confirm' && (
        <>
          <T kind="label">Erase your plan, food log, list, favorites, prices and reminder? This cannot be undone.</T>
          <View style={styles.wrap}>
            <Button
              label="Erase everything"
              onPress={() => {
                eraseAll();
                saveReminder(DEFAULT_REMINDER).catch(() => {});
                setStep('done');
              }}
            />
            <Button label="Cancel" onPress={() => setStep('start')} />
          </View>
        </>
      )}
      {step === 'done' && <T kind="label">Everything Basketweek saved on this phone has been erased.</T>}
    </Page>
  );
}
