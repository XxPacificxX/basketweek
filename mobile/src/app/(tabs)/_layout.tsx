import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { useColors } from '@/theme';

const { Trigger } = NativeTabs;

export default function TabLayout() {
  const c = useColors();
  return (
    <NativeTabs
      backgroundColor={c.ground}
      indicatorColor={c.header}
      tintColor={c.onHeader}
      iconColor={{ default: c.muted, selected: c.onHeader }}
      labelStyle={{ default: { color: c.muted }, selected: { color: c.ink } }}
      labelVisibilityMode="labeled"
      disableTransparentOnScrollEdge
    >
      <Trigger name="index">
        <Trigger.Icon sf="calendar" md="calendar_month" />
        <Trigger.Label>Week</Trigger.Label>
      </Trigger>
      <Trigger name="today">
        <Trigger.Icon sf="checklist" md="checklist" />
        <Trigger.Label>Today</Trigger.Label>
      </Trigger>
      <Trigger name="recipes">
        <Trigger.Icon sf="fork.knife" md="restaurant" />
        <Trigger.Label>Recipes</Trigger.Label>
      </Trigger>
      <Trigger name="shopping">
        <Trigger.Icon sf="basket" md="shopping_basket" />
        <Trigger.Label>Shopping</Trigger.Label>
      </Trigger>
      <Trigger name="more">
        <Trigger.Icon sf="ellipsis" md="more_horiz" />
        <Trigger.Label>More</Trigger.Label>
      </Trigger>
    </NativeTabs>
  );
}
