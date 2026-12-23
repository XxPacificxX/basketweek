import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import type { ReactNode } from 'react';
import {
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { plateSvg } from '@shared/lib/plate';
import { DAYS } from '@shared/lib/recipes';
import type { Recipe } from '@shared/lib/types';
import { useColors } from '@/theme';
import { useProgress } from './motion';
import { Switch } from './switch';

const TEXT = StyleSheet.create({
  title: { fontFamily: 'Parkinsans-Bold', fontSize: 32, lineHeight: 42 },
  heading: { fontFamily: 'Parkinsans-SemiBold', fontSize: 22, lineHeight: 30 },
  total: { fontFamily: 'Parkinsans-Bold', fontSize: 46, lineHeight: 50, fontVariant: ['tabular-nums'] },
  body: { fontFamily: 'Onest-Regular', fontSize: 16, lineHeight: 24 },
  label: { fontFamily: 'Onest-SemiBold', fontSize: 16, lineHeight: 20 },
  small: { fontFamily: 'Onest-Medium', fontSize: 14, lineHeight: 20 },
  step: { fontFamily: 'Parkinsans-SemiBold', fontSize: 28, lineHeight: 36 },
});

export function T({
  kind = 'body',
  color,
  style,
  ...props
}: TextProps & { kind?: keyof typeof TEXT; color?: string; style?: StyleProp<TextStyle> }) {
  const c = useColors();
  const heading = kind === 'title' || kind === 'heading';
  return (
    <Text
      accessibilityRole={heading ? 'header' : undefined}
      {...props}
      style={[TEXT[kind], { color: color ?? (kind === 'small' ? c.muted : c.ink) }, style]}
    />
  );
}

export type IconName = SymbolViewProps['name'];
export const Icon = ({ name, color, size = 22 }: { name: IconName; color: string; size?: number }) => (
  <SymbolView name={name} tintColor={color} size={size} />
);

interface ButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  label: string;
  /** main: the one filled action on a screen. onHeader: an outline on the header color. */
  kind?: 'main' | 'plain' | 'quiet' | 'onHeader' | 'headerAction';
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, kind = 'plain', icon, style, disabled, ...props }: ButtonProps) {
  const c = useColors();
  const look = {
    main: { backgroundColor: c.main, borderColor: c.main, color: c.onMain },
    plain: { backgroundColor: c.ground, borderColor: c.edge, color: c.ink },
    quiet: { backgroundColor: 'transparent', borderColor: 'transparent', color: c.link },
    headerAction: { backgroundColor: 'transparent', borderColor: 'transparent', color: c.onHeader },
    onHeader: { backgroundColor: 'transparent', borderColor: c.onHeader, color: c.onHeader },
  }[kind];
  const { color, ...box } = look;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      {...props}
      style={({ pressed }) => [
        styles.button,
        box,
        kind === 'main' && styles.main,
        (kind === 'quiet' || kind === 'headerAction') && styles.quiet,
        (pressed || disabled) && styles.faded,
        style,
      ]}
    >
      {icon && <Icon name={icon} color={color} size={20} />}
      <T kind="label" color={color} style={styles.center}>
        {label}
      </T>
    </Pressable>
  );
}

/** A small button that stays on or off. */
export function Chip({ label, on, onPress, hint }: { label: string; on: boolean; onPress: () => void; hint?: string }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      accessibilityLabel={hint}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, { backgroundColor: on ? c.ink : c.soft }, pressed && styles.faded]}
    >
      <T kind="label" color={on ? c.ground : c.ink} style={styles.chipText}>
        {label}
      </T>
    </Pressable>
  );
}

export const Chips = ({ children }: { children: ReactNode }) => <View style={styles.wrap}>{children}</View>;

/** The seven days on one line. */
export function DayPicker({ isOn, onPick }: { isOn: (day: number) => boolean; onPick: (day: number) => void }) {
  const c = useColors();
  return (
    <View style={styles.days}>
      {DAYS.map((name, day) => (
        <Pressable
          key={name}
          accessibilityRole="button"
          accessibilityState={{ selected: isOn(day) }}
          accessibilityLabel={name}
          onPress={() => onPick(day)}
          style={({ pressed }) => [
            styles.day,
            { backgroundColor: isOn(day) ? c.ink : c.soft },
            pressed && styles.faded,
          ]}
        >
          <T kind="small" color={isOn(day) ? c.ground : c.ink} maxFontSizeMultiplier={1.2}>
            {name.slice(0, 3)}
          </T>
        </Pressable>
      ))}
    </View>
  );
}

export function CheckBox({ on }: { on: boolean }) {
  const c = useColors();
  const progress = useProgress(on);
  return (
    <View style={[styles.box, { borderColor: on ? c.leaf : c.edge, backgroundColor: c.ground }]}>
      <Animated.View
        style={[styles.fill, { backgroundColor: c.leaf, opacity: progress, transform: [{ scale: progress }] }]}
      >
        <Icon name={{ ios: 'checkmark', android: 'check', web: 'check' }} color={c.onLeaf} size={18} />
      </Animated.View>
    </View>
  );
}

/** A setting that is on or off. */
export function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <Pressable
      accessible
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      accessibilityLabel={label}
      onPress={() => onChange(!on)}
      style={styles.check}
    >
      <T kind="label" style={styles.flex}>
        {label}
      </T>
      <View pointerEvents="none">
        <Switch on={on} />
      </View>
    </Pressable>
  );
}

/** A full-width row that opens another screen. */
export function LinkRow({ label, onPress }: { label: string; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.link, { borderColor: c.line }, pressed && styles.faded]}
    >
      <T kind="label" style={styles.flex}>
        {label}
      </T>
      <Icon name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} color={c.muted} size={20} />
    </Pressable>
  );
}

export function Stepper({
  label,
  value,
  text,
  onStep,
  canLower,
  canRaise,
}: {
  label: string;
  value: string;
  /** Read aloud in place of the value when the value alone is unclear. */
  text?: string;
  onStep: (direction: 1 | -1) => void;
  canLower: boolean;
  canRaise: boolean;
}) {
  return (
    <View style={styles.row}>
      <T kind="label" style={styles.flex}>
        {label}
      </T>
      <Button
        label="−"
        accessibilityLabel={`Lower ${label}`}
        disabled={!canLower}
        onPress={() => onStep(-1)}
        style={styles.square}
      />
      <T kind="label" accessibilityLabel={text} accessibilityLiveRegion="polite" style={styles.value}>
        {value}
      </T>
      <Button
        label="+"
        accessibilityLabel={`Raise ${label}`}
        disabled={!canRaise}
        onPress={() => onStep(1)}
        style={styles.square}
      />
    </View>
  );
}

export function Bar({ share }: { share: number }) {
  const c = useColors();
  return (
    <View style={[styles.bar, { backgroundColor: c.line }]}>
      <View style={{ height: 8, width: `${Math.min(100, share * 100)}%`, backgroundColor: c.leaf }} />
    </View>
  );
}

export const Plate = ({ recipe, size }: { recipe: Recipe; size: number }) => (
  <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
    <SvgXml xml={plateSvg(recipe)} width={size} height={size} />
  </View>
);

const isIos = Platform.OS === 'ios';

/**
 * Wraps a scrolling view. Moves it above the keyboard on Android, which iPhones do by themselves. With band, the
 * phone's status bar stays on the header color while the page scrolls.
 */
export function Frame({ band, children }: { band?: boolean; children: ReactNode }) {
  const c = useColors();
  const { top } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={styles.flex} behavior="padding" enabled={Platform.OS === 'android'}>
      {children}
      {band && <View style={[styles.strip, { height: top, backgroundColor: c.header }]} />}
    </KeyboardAvoidingView>
  );
}

/** The scrolling page used by every screen without a list. */
export function Page({ children, top }: { children: ReactNode; top?: ReactNode }) {
  const c = useColors();
  const { bottom } = useSafeAreaInsets();
  return (
    <Frame band={!!top}>
      <ScrollView
        style={{ backgroundColor: c.ground }}
        // Tabs and iPhones already keep content clear of the bottom edge.
        contentContainerStyle={{ paddingBottom: top || isIos ? 24 : bottom + 24 }}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        {top}
        <View style={styles.page}>{children}</View>
      </ScrollView>
    </Frame>
  );
}

/** The colored block at the top of each tab. iPhones move it below the status bar by themselves. */
export function Band({ children }: { children: ReactNode }) {
  const c = useColors();
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.band, { backgroundColor: c.header, paddingTop: isIos ? 16 : top + 16 }]}>{children}</View>
  );
}

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  strip: { position: 'absolute', top: 0, left: 0, right: 0 },
  center: { textAlign: 'center' },
  faded: { opacity: 0.55 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  page: { padding: 16, gap: 16 },
  band: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  main: { minHeight: 52 },
  button: {
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  quiet: { paddingHorizontal: 8 },
  // Phones keep header buttons clear of the edge by themselves. The browser preview does not.
  headerEdge: { marginRight: Platform.OS === 'web' ? 8 : 0 },
  chip: { minHeight: 44, minWidth: 44, paddingHorizontal: 16, borderRadius: 22, justifyContent: 'center' },
  chipText: { fontSize: 15, textAlign: 'center' },
  check: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48 },
  box: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  fill: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  link: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, borderTopWidth: 1 },
  days: { flexDirection: 'row', gap: 4 },
  day: { flex: 1, minHeight: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  half: { flex: 1, paddingHorizontal: 4 },
  square: { width: 48, paddingHorizontal: 0 },
  value: { minWidth: 56, textAlign: 'center', fontVariant: ['tabular-nums'] },
  bar: { height: 8, borderRadius: 4, overflow: 'hidden' },
});
