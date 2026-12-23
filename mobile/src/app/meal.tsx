import { Stack, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { number } from '@shared/lib/format';
import { PORTIONS, mealCalories, suggestAnother } from '@shared/lib/planner';
import { DAYS, RECIPE_BY_ID, SLOTS } from '@shared/lib/recipes';
import { Allergens, Ingredients, Method, facts } from '@/components/recipe';
import { useToast } from '@/components/toast';
import { Button, LinkRow, Page, Plate, Stepper, T, Toggle, styles } from '@/components/ui';
import { update, useStore } from '@/store';

export default function MealScreen() {
  const params = useLocalSearchParams<{ day: string; slot: string }>();
  const [day, slot] = [Number(params.day), Number(params.slot)];
  const state = useStore();
  const say = useToast();
  const meal = state.week[day]?.[slot];
  if (!meal) return null;
  const recipe = RECIPE_BY_ID[meal.id];
  const servings = meal.portion * state.people;
  const size = PORTIONS.indexOf(meal.portion);

  return (
    <Page>
      <Stack.Screen options={{ title: `${DAYS[day]} ${SLOTS[slot].toLowerCase()}` }} />
      <View style={own.head}>
        <Plate recipe={recipe} size={96} />
        <View style={styles.flex}>
          <T kind="heading">{recipe.name}</T>
          <T kind="small">{facts(`${number(mealCalories(meal))} calories a person`, `${recipe.minutes} min`)}</T>
        </View>
      </View>
      <Button
        kind="main"
        label="Start cooking"
        onPress={() => router.push({ pathname: '/cook/[id]', params: { id: recipe.id, servings } })}
      />
      <Stepper
        label="Portion"
        value={String(meal.portion)}
        canLower={size > 0}
        canRaise={size < PORTIONS.length - 1}
        onStep={(by) => update((d) => void (d.week[day][slot]!.portion = PORTIONS[size + by]))}
      />
      <Toggle
        label="Keep when I suggest a new week"
        on={!!meal.kept}
        onChange={(on) => update((d) => void (d.week[day][slot]!.kept = on))}
      />
      <View style={styles.row}>
        <Button
          label="Suggest another"
          style={styles.half}
          onPress={() => {
            const next = suggestAnother(state, day, slot);
            if (!next) return say({ text: 'No other recipe fits your settings' });
            update((d) => void (d.week[day][slot] = next));
            router.back();
            say({ text: `Swapped for ${RECIPE_BY_ID[next.id].name}`, canUndo: true });
          }}
        />
        <Button
          label="Choose another"
          style={styles.half}
          onPress={() => router.replace({ pathname: '/pick', params: { day, slot } })}
        />
      </View>
      <T kind="heading">Ingredients for {state.people}</T>
      <Ingredients recipe={recipe} servings={servings} />
      <T kind="heading">Method</T>
      <Method recipe={recipe} />
      <Allergens recipe={recipe} />
      <LinkRow
        label="Open recipe page"
        onPress={() => router.replace({ pathname: '/recipe/[id]', params: { id: recipe.id } })}
      />
      <Button
        kind="quiet"
        label="Remove from week"
        onPress={() => {
          router.back();
          update((d) => void (d.week[day][slot] = null));
          say({ text: 'Meal removed', canUndo: true });
        }}
      />
    </Page>
  );
}

const own = StyleSheet.create({ head: { flexDirection: 'row', alignItems: 'center', gap: 16 } });
