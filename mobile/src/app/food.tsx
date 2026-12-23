import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { MAX_FOOD_CALORIES, MAX_SERVINGS, entryCalories, productCodes, recentFoods } from '@shared/lib/foods';
import { number } from '@shared/lib/format';
import type { Food, LogEntry } from '@shared/lib/types';
import { Field } from '@/components/field';
import { FoodRow } from '@/components/food';
import { useToast } from '@/components/toast';
import { Button, Page, Stepper, T } from '@/components/ui';
import { findFood, log } from '@/foods';
import { update, useStore } from '@/store';

type Found = { code?: string; food: Food };

/** Shows one food before it is logged, whether it was scanned, typed in, or logged earlier. */
export default function FoodScreen() {
  const params = useLocalSearchParams<{ date: string; code?: string; entry?: string }>();
  const state = useStore();
  const say = useToast();
  const [entry] = useState(() => (params.entry === undefined ? undefined : state.log[Number(params.entry)]));
  const [codes] = useState(() => productCodes(params.code ?? ''));
  const [found, setFound] = useState<Found | null>(() => {
    if (entry) return { food: { name: entry.name, brand: '', kcal: entry.kcal, serving: '' } };
    const known = codes.find((code) => Object.hasOwn(state.products, code));
    return known ? { code: known, food: state.products[known] } : null;
  });
  const [status, setStatus] = useState<'looking' | 'missing' | 'offline' | 'ready'>(
    codes.length && !found ? 'looking' : 'ready',
  );
  const [servings, setServings] = useState(entry?.servings ?? 1);
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');

  useEffect(() => {
    if (status !== 'looking') return;
    let open = true;
    findFood(codes).then(
      (result) => {
        if (!open) return;
        setFound(result);
        setStatus(result ? 'ready' : 'missing');
      },
      () => open && setStatus('offline'),
    );
    return () => void (open = false);
  }, [codes, status]);

  const typed = Number(calories);
  const kcal = found ? found.food.kcal : typed;
  const valid = !!found || (!!name.trim() && calories !== '' && typed <= MAX_FOOD_CALORIES);
  const recent = found || codes.length ? [] : recentFoods(state.log);

  const save = () => {
    if (entry) {
      update((d) => void (d.log[Number(params.entry)].servings = servings));
      return router.back();
    }
    const food = found?.food ?? { name: name.trim(), brand: '', kcal: Math.round(typed), serving: '' };
    const code = found?.code ?? codes[0];
    log({ date: params.date, name: food.name, kcal: food.kcal, servings }, code ? { code, food } : undefined);
    router.back();
    say({ text: `${food.name} logged`, canUndo: true });
  };
  const addAgain = ({ name, kcal, servings }: LogEntry) => {
    log({ date: params.date, name, kcal, servings });
    router.back();
    say({ text: `${name} logged`, canUndo: true });
  };

  return (
    <Page>
      <Stack.Screen options={{ title: entry ? 'Change food' : 'Add food' }} />
      {status === 'looking' && <T accessibilityLiveRegion="polite">Looking up the barcode…</T>}
      {status === 'missing' && (
        <T kind="label" accessibilityLiveRegion="polite">
          This product is not in the USDA list. Copy it from the label once, and it works the next time you scan it.
        </T>
      )}
      {status === 'offline' && (
        <>
          <T kind="label" accessibilityLiveRegion="polite">
            The barcode could not be looked up. Check your connection, or copy the calories from the label.
          </T>
          <Button label="Try again" onPress={() => setStatus('looking')} />
        </>
      )}

      {found && (
        <View style={{ gap: 4 }}>
          <T kind="heading">{found.food.name}</T>
          {!!found.food.brand && <T kind="small">{found.food.brand}</T>}
          <T>
            {number(found.food.kcal)} calories a serving{found.food.serving && `. One serving is ${found.food.serving}`}
            .
          </T>
        </View>
      )}
      {!found && status !== 'looking' && (
        <>
          <Field label="Food" maxLength={80} value={name} onChangeText={setName} />
          <Field
            label="Calories in one serving"
            inputMode="numeric"
            maxLength={4}
            value={calories}
            onChangeText={(text) => setCalories(text.replace(/\D/g, ''))}
          />
        </>
      )}
      {status !== 'looking' && (
        <>
          <Stepper
            label="Servings"
            value={String(servings)}
            canLower={servings > 0.5}
            canRaise={servings < MAX_SERVINGS}
            onStep={(by) => setServings(Math.min(MAX_SERVINGS, Math.max(0.5, servings + by / 2)))}
          />
          <Button
            kind="main"
            label={entry ? 'Save' : valid ? `Add ${number(Math.round(kcal * servings))} calories` : 'Add'}
            disabled={!valid}
            onPress={save}
          />
        </>
      )}
      {entry && (
        <Button
          kind="quiet"
          label="Remove"
          onPress={() => {
            router.back();
            update((d) => void d.log.splice(Number(params.entry), 1));
            say({ text: 'Food removed', canUndo: true });
          }}
        />
      )}
      {!!found?.code && (
        <T kind="small">
          From USDA's list of US food labels, October 2026. Recipes and pack sizes change, so check it against your
          package.
        </T>
      )}
      {recent.length > 0 && (
        <View style={{ gap: 4 }}>
          <T kind="heading">Add again</T>
          {recent.map((other) => (
            <FoodRow
              key={`${other.name} ${other.kcal}`}
              name={other.name}
              details={other.servings === 1 ? '1 serving' : `${other.servings} servings`}
              end={`${number(entryCalories(other))} cal`}
              hint="Log it again"
              onPress={() => addAgain(other)}
            />
          ))}
        </View>
      )}
    </Page>
  );
}
