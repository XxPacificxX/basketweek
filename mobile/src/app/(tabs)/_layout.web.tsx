import { Tabs } from 'expo-router/tabs';
import { Icon } from '@/components/ui';
import { useColors } from '@/theme';

const TABS = [
  ['index', 'Week', 'calendar_month'],
  ['recipes', 'Recipes', 'restaurant'],
  ['shopping', 'Shopping', 'shopping_basket'],
  ['more', 'More', 'more_horiz'],
] as const;

/** Browser stand-in for the phone's own tab bar, used to preview and test the app on a computer. */
export default function TabLayout() {
  const c = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: c.link,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.ground, borderColor: c.line, height: 60 },
        tabBarLabelStyle: { fontFamily: 'Figtree-SemiBold', fontSize: 12 },
      }}
    >
      {TABS.map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{ title, tabBarIcon: ({ color }) => <Icon name={{ web: icon }} color={String(color)} size={24} /> }}
        />
      ))}
    </Tabs>
  );
}
