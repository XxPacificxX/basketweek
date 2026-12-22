import { useFonts } from 'expo-font';
import { Stack, router, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { ToastProvider } from '@/components/toast';
import { Button } from '@/components/ui';
import { load } from '@/store';
import { useColors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = { initialRouteName: '(tabs)' };

// Android shows a back arrow on every screen, so only iPhones need a close button on pop-up screens.
const close =
  Platform.OS === 'android' ? undefined : () => <Button kind="quiet" label="Close" onPress={() => router.back()} />;
const popUp = { presentation: 'modal', headerRight: close } as const;

export default function RootLayout() {
  const c = useColors();
  const [loaded, setLoaded] = useState(false);
  const [fonts, fontError] = useFonts({
    'Figtree-Regular': require('../../assets/fonts/Figtree-Regular.ttf'),
    'Figtree-Medium': require('../../assets/fonts/Figtree-Medium.ttf'),
    'Figtree-SemiBold': require('../../assets/fonts/Figtree-SemiBold.ttf'),
    'Gabarito-Bold': require('../../assets/fonts/Gabarito-Bold.ttf'),
    'Gabarito-ExtraBold': require('../../assets/fonts/Gabarito-ExtraBold.ttf'),
  });
  // White status bar text on the beet tabs, and over the dark gap above an iPhone's pop-up screens.
  const path = usePathname();
  const lightText =
    /^\/(recipes|shopping|more)?$/.test(path) || (Platform.OS === 'ios' && /^\/(settings|meal|pick|item)/.test(path));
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
          headerTitleStyle: { fontFamily: 'Gabarito-Bold', fontSize: 20, color: c.ink },
          headerStyle: { backgroundColor: c.ground },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: c.ground },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="recipe/[id]" options={{ title: 'Recipe' }} />
        <Stack.Screen name="cook/[id]" options={{ presentation: 'fullScreenModal', headerShown: false }} />
        <Stack.Screen name="settings" options={{ title: 'Plan settings', ...popUp }} />
        <Stack.Screen name="meal" options={{ title: '', ...popUp }} />
        <Stack.Screen name="pick" options={{ title: '', ...popUp }} />
        <Stack.Screen name="item" options={{ title: '', ...popUp }} />
        <Stack.Screen name="about" options={{ title: 'How the numbers work' }} />
        <Stack.Screen name="privacy" options={{ title: 'Privacy' }} />
      </Stack>
    </ToastProvider>
  );
}
