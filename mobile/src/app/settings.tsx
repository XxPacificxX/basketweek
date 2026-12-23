import { useState } from 'react';
import { View } from 'react-native';
import { LOW_CALORIES, MAX_CALORIES, MIN_CALORIES } from '@shared/lib/planner';
import { number } from '@shared/lib/format';
import { ALLERGENS, DIETS } from '@shared/lib/recipes';
import { Input } from '@/components/field';
import { Button, Chip, Chips, Page, Stepper, T, Toggle, styles } from '@/components/ui';
import { update, useStore } from '@/store';

const limit = (value: number) => Math.min(MAX_CALORIES, Math.max(MIN_CALORIES, value));

export default function Settings() {
  const state = useStore();
  const [calories, setCalories] = useState(String(state.calories));
  const saveCalories = (value: number) => {
    const next = value ? limit(Math.round(value)) : state.calories;
    setCalories(String(next));
    if (next !== state.calories) update((d) => void (d.calories = next));
  };
  const typed = Number(calories);

  return (
    <Page>
      <View style={{ gap: 6 }}>
        <T kind="label">Calories a day, each</T>
        <View style={styles.row}>
          <Button
            label="−"
            accessibilityLabel="Lower calories by 50"
            disabled={state.calories <= MIN_CALORIES}
            onPress={() => saveCalories(state.calories - 50)}
            style={styles.square}
          />
          <Input
            accessibilityLabel="Calories a day, each"
            inputMode="numeric"
            maxLength={4}
            selectTextOnFocus
            value={calories}
            onChangeText={(text) => {
              const digits = text.replace(/\D/g, '');
              setCalories(digits);
              // Saved as it is typed, so closing this screen never loses a valid number.
              const value = Number(digits);
              if (value === limit(value)) update((d) => void (d.calories = value));
            }}
            onBlur={() => saveCalories(typed)}
            style={[styles.flex, styles.center]}
          />
          <Button
            label="+"
            accessibilityLabel="Raise calories by 50"
            disabled={state.calories >= MAX_CALORIES}
            onPress={() => saveCalories(state.calories + 50)}
            style={styles.square}
          />
        </View>
        <T kind="small">
          Choose from {number(MIN_CALORIES)} to {number(MAX_CALORIES)}.
        </T>
      </View>
      {state.calories < LOW_CALORIES && (
        <T kind="label">
          Targets below 1,500 are low for many adults. Talk to a doctor or dietitian before following one.
        </T>
      )}
      <T kind="small">
        Calorie plans are for adults 18 and over. They are not suitable in pregnancy or for anyone with an eating
        disorder.
      </T>

      <Stepper
        label="People"
        value={String(state.people)}
        canLower={state.people > 1}
        canRaise={state.people < 8}
        onStep={(by) => update((d) => void (d.people += by))}
      />

      <View style={{ gap: 8 }}>
        <T kind="label">Food</T>
        <Chips>
          {DIETS.map((name, i) => (
            <Chip key={name} label={name} on={state.diet === i} onPress={() => update((d) => void (d.diet = i))} />
          ))}
        </Chips>
      </View>

      <Toggle
        label="Keep grocery cost down"
        on={state.lowCost}
        onChange={(on) => update((d) => void (d.lowCost = on))}
      />

      <View style={{ gap: 10 }}>
        <T kind="heading">Foods to avoid</T>
        <Chips>
          {ALLERGENS.map((name) => {
            const on = state.avoid.includes(name);
            return (
              <Chip
                key={name}
                label={name[0].toUpperCase() + name.slice(1)}
                on={on}
                onPress={() =>
                  update((d) => void (d.avoid = ALLERGENS.filter((a) => (a === name ? !on : d.avoid.includes(a)))))
                }
              />
            );
          })}
        </Chips>
        <T kind="small">
          This leaves out recipes that list these ingredients. It cannot rule out traces, so check every label.
        </T>
      </View>
      <T kind="small">Your planned meals stay as they are until you suggest a new week.</T>
    </Page>
  );
}
