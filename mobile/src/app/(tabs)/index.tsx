import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { money, number } from '@shared/lib/format';
import { averageCalories, dayCalories, emptyWeek, mealCalories, suggestWeek } from '@shared/lib/planner';
import { DAYS, DIETS, RECIPE_BY_ID, SLOTS, fits } from '@shared/lib/recipes';
import { estimatedTotal } from '@shared/lib/shopping';
import type { State } from '@shared/lib/types';
import { LOGO_WHITE } from '@/components/logo';
import { RecipeRow } from '@/components/recipe';
import { useToast } from '@/components/toast';
import { Band, Bar, Button, Page, T, styles } from '@/components/ui';
import { update, useStore } from '@/store';
import { useColors } from '@/theme';

const today = () => (new Date().getDay() + 6) % 7;

export default function Week() {
  const state = useStore();
  const c = useColors();
  const say = useToast();
  const [d, setDay] = useState(today);

  const average = averageCalories(state.week);
  const total = estimatedTotal(state);
  const eaten = dayCalories(state.week[d]);
  const misfits = state.week.flat().filter((meal) => meal && !fits(RECIPE_BY_ID[meal.id], state)).length;
  const settings = [
    `${number(state.calories)} calories a day`,
    `${state.people} ${state.people === 1 ? 'person' : 'people'}`,
    DIETS[state.diet],
    state.avoid.length > 0 && `no ${state.avoid.join(', ')}`,
    state.lowCost && 'low cost',
  ]
    .filter(Boolean)
    .join(' · ');
  const change = (text: string, edit: (draft: State) => void) => {
    update(edit);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    say({ text, canUndo: true });
  };

  return (
    <Page
      top={
        <Band>
          <View accessible accessibilityRole="image" accessibilityLabel="Basketweek">
            <SvgXml xml={LOGO_WHITE} width={172} height={28} />
          </View>
          <T color={c.onBeetMuted}>{settings}</T>
          <View style={styles.row}>
            <Button
              kind="main"
              label="Suggest my week"
              style={styles.flex}
              onPress={() =>
                change('New week suggested', (draft) => {
                  draft.week = suggestWeek(draft);
                  draft.inCart = {};
                })
              }
            />
            <Button kind="onBeet" label="Settings" onPress={() => router.push('/settings')} />
          </View>
        </Band>
      }
    >
      <View style={own.summary}>
        <T kind="heading">{average ? `Your week averages ${number(average)} calories a day` : 'Your week is empty'}</T>
        <T>
          {average
            ? `Estimated groceries: ${money(total)} for the week, or ${money(total / state.people / 7)} a person a day.`
            : 'Suggest a week above, or add meals one at a time.'}
        </T>
        {misfits > 0 && (
          <T kind="label">
            {misfits === 1 ? '1 planned meal does' : `${misfits} planned meals do`} not fit your food settings. Suggest
            a new week to replace {misfits === 1 ? 'it' : 'them'}.
          </T>
        )}
      </View>

      <View style={own.days}>
        {DAYS.map((name, i) => {
          const isToday = i === today();
          return (
            <Pressable
              key={name}
              accessibilityRole="button"
              accessibilityState={{ selected: i === d }}
              accessibilityLabel={isToday ? `${name}, today` : name}
              onPress={() => setDay(i)}
              style={[
                own.day,
                { backgroundColor: isToday ? c.sun : c.soft, borderColor: i === d ? c.link : isToday ? c.sun : c.soft },
              ]}
            >
              <T kind="label" color={isToday ? c.onSun : c.ink} maxFontSizeMultiplier={1.2} style={own.dayText}>
                {name.slice(0, 3)}
              </T>
            </Pressable>
          );
        })}
      </View>

      <View style={own.summary}>
        <T kind="heading">
          {DAYS[d]}
          {d === today() && ', today'}
        </T>
        <Bar share={eaten / state.calories} />
        <T kind="small">
          {number(eaten)} of {number(state.calories)} calories
        </T>
      </View>

      {state.week[d].map((meal, s) =>
        meal ? (
          <RecipeRow
            key={s}
            recipe={RECIPE_BY_ID[meal.id]}
            above={SLOTS[s]}
            details={[
              `${number(mealCalories(meal))} cal`,
              meal.portion !== 1 && `${meal.portion}× portion`,
              meal.kept && 'Kept',
              !fits(RECIPE_BY_ID[meal.id], state) && 'Does not fit',
            ]
              .filter(Boolean)
              .join(' · ')}
            onPress={() => router.push({ pathname: '/meal', params: { day: d, slot: s } })}
          />
        ) : (
          <Pressable
            key={s}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/pick', params: { day: d, slot: s } })}
            style={[own.empty, { borderColor: c.edge }]}
          >
            <T kind="label" color={c.link}>
              Add {SLOTS[s].toLowerCase()}
            </T>
          </Pressable>
        ),
      )}

      {average > 0 && (
        <Button
          kind="quiet"
          label="Clear week"
          onPress={() => change('Week cleared', (draft) => void (draft.week = emptyWeek()))}
        />
      )}
      <T kind="small">
        Calorie plans are for adults 18 and over. They are not suitable in pregnancy or for anyone with an eating
        disorder. Check with a doctor if you have a health condition.
      </T>
    </Page>
  );
}

const own = StyleSheet.create({
  summary: { gap: 6 },
  days: { flexDirection: 'row', gap: 5 },
  day: { flex: 1, minHeight: 48, borderRadius: 10, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  dayText: { fontSize: 14 },
  empty: {
    minHeight: 64,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
