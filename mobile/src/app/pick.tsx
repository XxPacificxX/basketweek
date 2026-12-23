import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DAYS, RECIPES, SLOTS, fits, matches } from '@shared/lib/recipes';
import { Input } from '@/components/field';
import { RecipeRow, facts } from '@/components/recipe';
import { useToast } from '@/components/toast';
import { Frame, T } from '@/components/ui';
import { update, useStore } from '@/store';

export default function Pick() {
  const params = useLocalSearchParams<{ day: string; slot: string }>();
  const [day, slot] = [Number(params.day), Number(params.slot)];
  const state = useStore();
  const say = useToast();
  const { bottom } = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const options = RECIPES.filter((r) => r.slot === slot && fits(r, state) && matches(r, query)).sort(
    (a, b) => Number(!!state.favorites[b.id]) - Number(!!state.favorites[a.id]),
  );
  return (
    <>
      <Stack.Screen options={{ title: `${SLOTS[slot]} for ${DAYS[day]}` }} />
      <Frame>
        <FlatList
          data={options}
          keyExtractor={(r) => r.id}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 16, gap: 8, paddingBottom: bottom + 24 }}
          ListHeaderComponent={
            <View style={{ paddingBottom: 8 }}>
              <Input accessibilityLabel="Search meals" placeholder="Search" value={query} onChangeText={setQuery} />
            </View>
          }
          ListEmptyComponent={<T>No meals match. Try another word, or change your food settings.</T>}
          renderItem={({ item: r }) => (
            <RecipeRow
              recipe={r}
              details={facts(`${r.kcal} cal`, `${r.minutes} min`, !!state.favorites[r.id] && 'Favorite')}
              onPress={() => {
                const portion = state.week[day].find(Boolean)?.portion ?? 1;
                update((d) => void (d.week[day][slot] = { id: r.id, portion }));
                router.back();
                say({ text: `${r.name} added`, canUndo: true });
              }}
            />
          )}
        />
      </Frame>
    </>
  );
}
