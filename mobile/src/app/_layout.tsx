import { useFonts } from 'expo-font';
import { Stack, router, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { ToastProvider } from '@/components/toast';
import { Button, styles } from '@/components/ui';
import { load } from '@/store';
import { useColors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = { initialRouteName: '(tabs)' };

// Android shows a back arrow on every screen, so only iPhones need a close button on pop-up screens.
const close =
  Platform.OS === 'android'
    ? undefined
    : () => <Button kind="quiet" label="Close" onPress={() => router.back()} style={styles.headerEdge} />;
const popUp = {
  presentation: 'modal',
  headerRight: close,
  // iPhones have no back arrow here. The browser preview adds one unless told not to.
  ...(Platform.OS === 'web' && { headerLeft: () => null }),
} as const;

export default function RootLayout() {
  const c = useColors();
  const [loaded, setLoaded] = useState(false);
  const [fonts, fontError] = useFonts({
    'Onest-Regular': require('../../assets/fonts/Onest-Regular.ttf'),
    'Onest-Medium': require('../../assets/fonts/Onest-Medium.ttf'),
    'Onest-SemiBold': require('../../assets/fonts/Onest-SemiBold.ttf'),
    'Parkinsans-SemiBold': require('../../assets/fonts/Parkinsans-SemiBold.ttf'),
    'Parkinsans-Bold': require('../../assets/fonts/Parkinsans-Bold.ttf'),
  });
  // iPhones leave a dark gap above pop-up screens, so the status bar text turns white there.
  const path = usePathname();
  const lightText = Platform.OS === 'ios' && /^\/(settings|meal|pick|item|scan|food)/.test(path);
  const ready = loaded && (fonts || !!fontError);

  useEffect(() => void load().then(() => setLoaded(true)), []);
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);
  useEffect(() => void SystemUI.setBackgroundColorAsync(c.ground), [c.ground]);

  if (!ready) return null;
  return (
    <ToastProvider>
      <StatusBar style={lightText ? 'light' : 'auto'} />
      <Stack
        screenOptions={{
          headerTintColor: c.link,
          headerTitleStyle: { fontFamily: 'Parkinsans-SemiBold', fontSize: 19, color: c.ink },
          headerStyle: { backgroundColor: c.ground },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: c.ground },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="recipe/[id]"
          options={{ title: 'Recipe', headerStyle: { backgroundColor: c.header }, headerTintColor: c.onHeader }}
        />
        <Stack.Screen name="cook/[id]" options={{ presentation: 'fullScreenModal', headerShown: false }} />
        <Stack.Screen name="settings" options={{ title: 'Plan settings', ...popUp }} />
        <Stack.Screen name="meal" options={{ title: '', ...popUp }} />
        <Stack.Screen name="pick" options={{ title: '', ...popUp }} />
        <Stack.Screen name="item" options={{ title: '', ...popUp }} />
        <Stack.Screen name="scan" options={{ title: 'Scan a food', ...popUp }} />
        <Stack.Screen name="food" options={{ title: '', ...popUp }} />
        <Stack.Screen name="about" options={{ title: 'How the numbers work' }} />
        <Stack.Screen name="privacy" options={{ title: 'Privacy' }} />
      </Stack>
    </ToastProvider>
  );
}
