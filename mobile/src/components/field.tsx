import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { useColors } from '@/theme';
import { T, styles } from './ui';

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={[styles.flex, own.field]}>
      <T kind="label">{label}</T>
      <Input accessibilityLabel={label} {...props} />
    </View>
  );
}

export function Input(props: TextInputProps) {
  const c = useColors();
  return (
    <TextInput
      placeholderTextColor={c.muted}
      returnKeyType="done"
      {...props}
      style={[own.input, { color: c.ink, borderColor: c.edge, backgroundColor: c.ground }, props.style]}
    />
  );
}

const own = StyleSheet.create({
  field: { gap: 6 },
  input: {
    fontFamily: 'Onest-Medium',
    fontSize: 16,
    minHeight: 48,
    minWidth: 0,
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 18,
  },
});
