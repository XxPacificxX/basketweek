import { Stack, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { number } from '@shared/lib/format';
import { PORTIONS, mealCalories, suggestAnother } from '@shared/lib/planner';
import { DAYS, RECIPE_BY_ID, SLOTS } from '@shared/lib/recipes';
import { Allergens, Ingredients, Method } from '@/components/recipe';
import { useToast } from '@/components/toast';
import { Button, Check, Page, Plate, Stepper, T, styles } from '@/components/ui';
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
          <T kind="small">
            {number(mealCalories(meal))} calories a person · {recipe.minutes} min
          </T>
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
      <Check
        label="Keep this meal when I suggest a new week"
        checked={!!meal.kept}
        onChange={(on) => update((d) => void (d.week[day][slot]!.kept = on))}
      />
      <View style={styles.wrap}>
        <Button
          label="Suggest another"
          onPress={() => {
            const next = suggestAnother(state, day, slot);
            if (!next) return say({ text: 'No other recipe fits your settings' });
            update((d) => void (d.week[day][slot] = next));
            router.back();
            say({ text: `Swapped for ${RECIPE_BY_ID[next.id].name}`, canUndo: true });
          }}
        />
        <Button label="Choose another" onPress={() => router.replace({ pathname: '/pick', params: { day, slot } })} />
        <Button
          label="Remove"
          onPress={() => {
            router.back();
            update((d) => void (d.week[day][slot] = null));
            say({ text: 'Meal removed', canUndo: true });
          }}
        />
      </View>
      <T kind="heading">Ingredients for {state.people}</T>
      <Ingredients recipe={recipe} servings={servings} />
      <T kind="heading">Method</T>
      <Method recipe={recipe} />
      <Allergens recipe={recipe} />
      <Button
        label="Open recipe page"
        onPress={() => router.replace({ pathname: '/recipe/[id]', params: { id: recipe.id } })}
      />
    </Page>
  );
}

const own = StyleSheet.create({ head: { flexDirection: 'row', alignItems: 'center', gap: 16 } });
