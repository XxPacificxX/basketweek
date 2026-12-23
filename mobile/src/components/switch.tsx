import { Switch as PhoneSwitch } from 'react-native';
import { useColors } from '@/theme';

/** The phone's own switch in the app's colors. The row around it takes the tap. */
export function Switch({ on }: { on: boolean }) {
  const c = useColors();
  return <PhoneSwitch value={on} trackColor={{ true: c.leaf, false: c.edge }} thumbColor="#ffffff" />;
}
