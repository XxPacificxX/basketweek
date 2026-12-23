import { Tabs } from 'expo-router/tabs';
import { StyleSheet, View } from 'react-native';
import { Icon } from '@/components/ui';
import { useColors } from '@/theme';

const TABS = [
  ['index', 'Week', 'calendar_month'],
  ['today', 'Today', 'checklist'],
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
        tabBarActiveTintColor: c.onHeader,
        tabBarInactiveTintColor: c.muted,
        tabBarStyle: { backgroundColor: c.ground, borderColor: c.line, height: 66, paddingTop: 6 },
        tabBarItemStyle: { paddingHorizontal: 0 },
        tabBarLabelStyle: { fontFamily: 'Onest-SemiBold', fontSize: 11.5, marginHorizontal: -4 },
      }}
    >
      {TABS.map(([name, title, icon]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color, focused }) => (
              <View style={[own.icon, focused && { backgroundColor: c.header }]}>
                <Icon name={{ web: icon }} color={String(color)} size={22} />
              </View>
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

const own = StyleSheet.create({
  icon: { width: 56, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
});
