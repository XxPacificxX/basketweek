import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { productCodes } from '@shared/lib/foods';
import { Input } from '@/components/field';
import { Button, Page, T, styles } from '@/components/ui';
import { useColors } from '@/theme';

export default function Scan() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const c = useColors();
  const [permission, askPermission] = useCameraPermissions();
  const [failed, setFailed] = useState(false);
  const [typed, setTyped] = useState('');
  const [wrong, setWrong] = useState(false);
  // The camera reports the same barcode many times a second.
  const found = useRef(false);

  const open = (text: string) => {
    if (found.current || !productCodes(text).length) return false;
    found.current = true;
    router.replace({ pathname: '/food', params: { date, code: text } });
    return true;
  };
  const refused = !!permission && !permission.granted && !permission.canAskAgain;

  return (
    <Page>
      {permission?.granted && !failed ? (
        <>
          <View style={[own.window, { backgroundColor: c.soft }]}>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
              onBarcodeScanned={({ data }) => {
                if (open(data)) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
              }}
              onMountError={() => setFailed(true)}
            />
            <View pointerEvents="none" style={own.frame} />
          </View>
          <T style={styles.center}>Point the camera at the barcode on the package.</T>
        </>
      ) : failed || refused ? (
        <>
          <T kind="label">The camera is not available here. Type the barcode instead.</T>
          {refused && Platform.OS !== 'web' && (
            <Button label="Allow the camera in settings" onPress={() => Linking.openSettings()} />
          )}
        </>
      ) : (
        permission && (
          <>
            <T>The camera only looks for a barcode. No photo is taken or saved.</T>
            <Button
              kind="main"
              label="Turn on the camera"
              onPress={async () => {
                try {
                  if (!(await askPermission()).granted && Platform.OS === 'web') setFailed(true);
                } catch {
                  setFailed(true);
                }
              }}
            />
          </>
        )
      )}

      <View style={own.type}>
        <T kind="label">Or type the barcode</T>
        <View style={styles.row}>
          <Input
            accessibilityLabel="Barcode number"
            placeholder="Barcode number"
            inputMode="numeric"
            maxLength={18}
            value={typed}
            onChangeText={(text) => {
              setTyped(text);
              setWrong(false);
            }}
            onSubmitEditing={() => setWrong(!open(typed))}
            style={styles.flex}
          />
          <Button label="Find" disabled={!typed.trim()} onPress={() => setWrong(!open(typed))} />
        </View>
        {wrong && (
          <T kind="label" accessibilityLiveRegion="polite">
            That does not match a food barcode. Check every number, including the small ones at each end.
          </T>
        )}
      </View>
      <Button
        kind="quiet"
        label="Add without a barcode"
        onPress={() => router.replace({ pathname: '/food', params: { date } })}
      />
    </Page>
  );
}

const own = StyleSheet.create({
  window: { height: 280, borderRadius: 28, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  // White with a dark edge, so it shows on any package.
  frame: {
    width: '78%',
    height: 130,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#ffffff',
    outlineWidth: 1,
    outlineColor: '#33180f',
    outlineStyle: 'solid',
  },
  type: { gap: 6 },
});
