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
import { logoSvg } from '@/components/logo';
import { RecipeRow } from '@/components/recipe';
import { useToast } from '@/components/toast';
import { Band, Button, Page, T, styles } from '@/components/ui';
import { update, useStore } from '@/store';
import { useColors } from '@/theme';

const today = () => (new Date().getDay() + 6) % 7;

export default function Week() {
  const state = useStore();
  const c = useColors();
  const say = useToast();
  const [d, setDay] = useState(today);
  const now = today();

  const average = averageCalories(state.week);
  const total = estimatedTotal(state);
  const eaten = dayCalories(state.week[d]);
  const misfits = state.week.flat().filter((meal) => meal && !fits(RECIPE_BY_ID[meal.id], state)).length;
  const settings = [
    `${state.people} ${state.people === 1 ? 'person' : 'people'}`,
    DIETS[state.diet].toLowerCase(),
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
          <View style={styles.row}>
            <View accessible accessibilityRole="image" accessibilityLabel="Basketweek" style={styles.flex}>
              <SvgXml xml={logoSvg(c.logo, c.onHeader)} width={195} height={30} />
            </View>
            <Button kind="onHeader" label="Settings" onPress={() => router.push('/settings')} />
          </View>
          <View>
            <T kind="title" color={c.onHeader}>
              {DAYS[d]}
              {d === now && ', today'}
            </T>
            <T color={c.onHeaderMuted}>
              {number(eaten)} of {number(state.calories)} calories
            </T>
          </View>
          <View style={own.days}>
            {DAYS.map((name, i) => {
              const color = i === d ? c.onMain : c.onHeader;
              const date = new Date();
              date.setDate(date.getDate() - now + i);
              return (
                <Pressable
                  key={name}
                  accessibilityRole="button"
                  accessibilityState={{ selected: i === d }}
                  accessibilityLabel={i === now ? `${name}, today` : name}
                  onPress={() => setDay(i)}
                  style={[
                    own.day,
                    i === now && { borderColor: c.onHeader },
                    i === d && { backgroundColor: c.main, borderColor: c.main },
                  ]}
                >
                  <T kind="small" color={color} maxFontSizeMultiplier={1.2} style={own.dayName}>
                    {name.slice(0, 3)}
                  </T>
                  <T kind="label" color={color} maxFontSizeMultiplier={1.2}>
                    {date.getDate()}
                  </T>
                </Pressable>
              );
            })}
          </View>
        </Band>
      }
    >
      {misfits > 0 && (
        <T kind="label">
          {misfits === 1 ? '1 planned meal does' : `${misfits} planned meals do`} not fit your food settings. Suggest a
          new week to replace {misfits === 1 ? 'it' : 'them'}.
        </T>
      )}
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

      <Button
        kind="main"
        label="Suggest my week"
        onPress={() =>
          change('New week suggested', (draft) => {
            draft.week = suggestWeek(draft);
            draft.inCart = {};
          })
        }
      />
      <View style={own.summary}>
        <T kind="heading">{average ? `Your week averages ${number(average)} calories a day` : 'Your week is empty'}</T>
        <T>
          {average
            ? `Estimated groceries: ${money(total)} for the week, or ${money(total / state.people / 7)} a person a day.`
            : 'Suggest a week, or add meals one at a time.'}
        </T>
        <T kind="small">Planned for {settings}</T>
      </View>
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
  days: { flexDirection: 'row', gap: 2, marginHorizontal: -6 },
  day: {
    flex: 1,
    minHeight: 62,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayName: { fontSize: 13 },
  empty: {
    minHeight: 64,
    borderRadius: 28,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
