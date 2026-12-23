import { StyleSheet, View } from 'react-native';
import { useColors } from '@/theme';

/** Browser stand-in for the phone's own switch. */
export function Switch({ on }: { on: boolean }) {
  const c = useColors();
  return (
    <View style={[own.track, { backgroundColor: on ? c.leaf : c.edge, alignItems: on ? 'flex-end' : 'flex-start' }]}>
      <View style={own.thumb} />
    </View>
  );
}

const own = StyleSheet.create({
  track: { width: 52, height: 32, borderRadius: 16, padding: 3 },
  thumb: { width: 26, height: 26, borderRadius: 13, backgroundColor: '#ffffff' },
});
