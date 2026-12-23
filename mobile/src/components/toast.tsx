import { usePathname } from 'expo-router';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { subscribe, undo } from '@/store';
import { useColors } from '@/theme';
import { SlideIn } from './motion';
import { Button, T, styles } from './ui';

interface Message {
  text: string;
  canUndo?: boolean;
}

const ToastContext = createContext<(message: Message) => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const c = useColors();
  const { bottom } = useSafeAreaInsets();
  const [message, setMessage] = useState<Message | null>(null);
  const path = usePathname();
  // Undo only covers the latest change, so the message goes away when another change is made or another task opens.
  useEffect(() => {
    if (/^\/(settings|meal|pick|item|cook|scan|food)/.test(path)) setMessage(null);
  }, [path]);
  useEffect(() => {
    if (!message) return;
    const unsubscribe = subscribe(() => setMessage(null));
    AccessibilityInfo.announceForAccessibility(message.text);
    const timer = setTimeout(() => setMessage(null), 7000);
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, [message]);
  return (
    <ToastContext value={setMessage}>
      {children}
      {message && (
        <View pointerEvents="box-none" style={[own.area, { bottom: bottom + 88 }]}>
          <SlideIn key={message.text} y={16} style={[own.toast, { backgroundColor: c.ink }]}>
            <T kind="label" color={c.ground} style={styles.flex}>
              {message.text}
            </T>
            {message.canUndo && (
              <Button
                label="Undo"
                onPress={() => {
                  undo();
                  setMessage(null);
                }}
              />
            )}
          </SlideIn>
        </View>
      )}
    </ToastContext>
  );
}

const own = StyleSheet.create({
  area: { position: 'absolute', left: 12, right: 12 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    borderRadius: 32,
    paddingVertical: 6,
    paddingLeft: 22,
    paddingRight: 6,
  },
});
