import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { LOG_DAYS, dateKey, daysBefore, entryCalories, loggedCalories } from '@shared/lib/foods';
import { number } from '@shared/lib/format';
import { MIN_CALORIES, mealCalories } from '@shared/lib/planner';
import { RECIPE_BY_ID, SLOTS } from '@shared/lib/recipes';
import { FoodRow } from '@/components/food';
import { useToast } from '@/components/toast';
import { Band, Bar, Button, Page, T, styles } from '@/components/ui';
import { log, useToday } from '@/foods';
import { useStore } from '@/store';
import { useColors } from '@/theme';

export default function Today() {
  const state = useStore();
  const c = useColors();
  const say = useToast();
  const today = useToday();
  const [back, setBack] = useState(0);

  const shown = daysBefore(back, new Date(`${today}T12:00`));
  const date = dateKey(shown);
  const weekday = (shown.getDay() + 6) % 7;
  const total = loggedCalories(state.log, date);
  const eaten = state.log.map((entry, index) => ({ entry, index })).filter(({ entry }) => entry.date === date);
  // The plan covers Monday to Sunday of this week, so older days have no planned meals to show.
  const isThisWeek = back <= (new Date(`${today}T12:00`).getDay() + 6) % 7;
  const planned = (isThisWeek ? state.week[weekday] : []).flatMap((meal, slot) =>
    meal && !eaten.some(({ entry }) => entry.recipe === meal.id) ? [{ meal, slot }] : [],
  );
  const title =
    back === 0
      ? 'Today'
      : back === 1
        ? 'Yesterday'
        : shown.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <Page
      top={
        <Band>
          <View style={styles.row}>
            <T kind="title" color={c.onHeader} style={styles.flex}>
              {title}
            </T>
            <Button
              kind="onHeader"
              label="‹"
              accessibilityLabel="Day before"
              disabled={back >= LOG_DAYS - 1}
              onPress={() => setBack(back + 1)}
              style={styles.square}
            />
            <Button
              kind="onHeader"
              label="›"
              accessibilityLabel="Day after"
              disabled={back === 0}
              onPress={() => setBack(back - 1)}
              style={styles.square}
            />
          </View>
          <View accessible>
            <T kind="total" color={c.onHeader}>
              {number(total)}
            </T>
            <T color={c.onHeaderMuted}>of {number(state.calories)} calories</T>
          </View>
          <Bar share={total / state.calories} />
        </Band>
      }
    >
      <Button
        kind="main"
        label="Scan a food"
        icon={{ ios: 'barcode.viewfinder', android: 'barcode_scanner', web: 'barcode_scanner' }}
        onPress={() => router.push({ pathname: '/scan', params: { date } })}
      />
      <Button label="Add without scanning" onPress={() => router.push({ pathname: '/food', params: { date } })} />

      <View style={own.list}>
        <T kind="heading">Eaten</T>
        {eaten.map(({ entry, index }) => (
          <FoodRow
            key={index}
            name={entry.name}
            details={entry.servings === 1 ? '1 serving' : `${entry.servings} servings`}
            end={`${number(entryCalories(entry))} cal`}
            hint="Change or remove"
            onPress={() => router.push({ pathname: '/food', params: { date, entry: index } })}
          />
        ))}
        {!eaten.length && <T>Nothing logged yet.</T>}
      </View>

      {planned.length > 0 && (
        <View style={own.list}>
          <T kind="heading">Planned</T>
          {planned.map(({ meal, slot }) => {
            const { name } = RECIPE_BY_ID[meal.id];
            return (
              <FoodRow
                key={slot}
                name={name}
                details={`${SLOTS[slot]} · ${number(mealCalories(meal))} cal`}
                end="Log"
                hint="Add to what you ate"
                onPress={() => {
                  log({ date, name, kcal: mealCalories(meal), servings: 1, recipe: meal.id });
                  Haptics.selectionAsync().catch(() => {});
                  say({ text: `${name} logged`, canUndo: true });
                }}
              />
            );
          })}
        </View>
      )}

      {back > 0 && total > 0 && total < MIN_CALORIES && (
        <T kind="label">
          This may not be everything you ate. Eating less than {number(MIN_CALORIES)} calories a day is too low for most
          adults, so talk to a doctor or dietitian if it happens often.
        </T>
      )}
      <T kind="small">
        Your target is a guide, not a limit. Labels and portions vary, so treat the total as an estimate. If counting
        calories starts to worry you, take a break and talk to a doctor or someone you trust.
      </T>
    </Page>
  );
}

const own = StyleSheet.create({ list: { gap: 4 } });
