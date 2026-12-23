import * as Haptics from 'expo-haptics';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { DAYS, DIETS, RECIPE_BY_ID, SLOTS } from '@shared/lib/recipes';
import { Allergens, Ingredients, Method, RecipeVideo, facts } from '@/components/recipe';
import { useToast } from '@/components/toast';
import { Button, DayPicker, LinkRow, Page, Plate, Stepper, T, styles } from '@/components/ui';
import { update, useStore } from '@/store';
import { useColors } from '@/theme';

export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const state = useStore();
  const c = useColors();
  const say = useToast();
  const [adding, setAdding] = useState(false);
  // Looking at a recipe for more people does not change the week plan.
  const [people, setPeople] = useState(state.people);
  const recipe = RECIPE_BY_ID[id];
  if (!recipe)
    return (
      <Page>
        <T>This recipe is not in the app.</T>
      </Page>
    );
  const saved = !!state.favorites[id];

  return (
    <Page>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Button
              kind="headerAction"
              style={styles.headerEdge}
              label={saved ? 'Saved' : 'Save'}
              accessibilityLabel={saved ? 'Remove favorite' : 'Save as favorite'}
              icon={{ ios: saved ? 'heart.fill' : 'heart', android: 'favorite', web: 'favorite' }}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                update((d) => void (d.favorites[id] = !saved));
              }}
            />
          ),
        }}
      />
      <View style={own.picture}>
        <View style={[own.field, { backgroundColor: c.header }]} />
        <Plate recipe={recipe} size={220} />
      </View>
      <View style={own.head}>
        <T kind="title">{recipe.name}</T>
        <T kind="label">
          {facts(
            `${recipe.kcal} calories a serving`,
            `${recipe.minutes} min`,
            SLOTS[recipe.slot],
            recipe.diet > 0 && DIETS[recipe.diet],
          )}
        </T>
      </View>
      <Button
        kind="main"
        label="Start cooking"
        onPress={() => router.push({ pathname: '/cook/[id]', params: { id, servings: people } })}
      />
      <Button label="Add to week" accessibilityState={{ expanded: adding }} onPress={() => setAdding(!adding)} />
      {adding && (
        <View style={own.head}>
          <T kind="small">Pick a day. This replaces the {SLOTS[recipe.slot].toLowerCase()} already planned for it.</T>
          <DayPicker
            isOn={(day) => state.week[day][recipe.slot]?.id === id}
            onPick={(day) => {
              update((d) => void (d.week[day][recipe.slot] = { id, portion: 1 }));
              setAdding(false);
              say({ text: `Added to ${DAYS[day]}`, canUndo: true });
            }}
          />
        </View>
      )}
      <T kind="heading">Ingredients</T>
      <Stepper
        label="People"
        value={String(people)}
        canLower={people > 1}
        canRaise={people < 8}
        onStep={(by) => setPeople(people + by)}
      />
      <Ingredients recipe={recipe} servings={people} />
      <T kind="heading">Method</T>
      <Method recipe={recipe} />
      <T kind="heading">Allergens</T>
      <Allergens recipe={recipe} />
      <RecipeVideo recipe={recipe} />
      <T kind="small">Calories are estimates based on USDA food data.</T>
      <LinkRow label="How the numbers work" onPress={() => router.push('/about')} />
    </Page>
  );
}

const own = StyleSheet.create({
  // The plate hangs over the lower edge of the header color. The large top offset covers the bounce on iPhones.
  picture: { alignItems: 'center' },
  field: {
    position: 'absolute',
    top: -416,
    bottom: 100,
    left: -16,
    right: -16,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  head: { gap: 8 },
});
