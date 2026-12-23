import { Pressable, StyleSheet, View } from 'react-native';
import { useColors } from '@/theme';
import { T, styles } from './ui';

export function FoodRow({
  name,
  details,
  end,
  hint,
  onPress,
}: {
  name: string;
  details: string;
  end: string;
  hint: string;
  onPress: () => void;
}) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={hint}
      onPress={onPress}
      style={({ pressed }) => [own.row, { borderColor: c.line }, pressed && styles.faded]}
    >
      <View style={styles.flex}>
        <T kind="label">{name}</T>
        <T kind="small">{details}</T>
      </View>
      <T kind="label" color={c.link}>
        {end}
      </T>
    </Pressable>
  );
}

const own = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 8, borderTopWidth: 1 },
});
