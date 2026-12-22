import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RECIPE_BY_ID } from '@shared/lib/recipes';
import { Allergens, Ingredients } from '@/components/recipe';
import { Bar, Button, T, styles } from '@/components/ui';
import { useColors } from '@/theme';

/** One step at a time in large text, with the screen kept on. */
export default function Cook() {
  useKeepAwake();
  const params = useLocalSearchParams<{ id: string; servings?: string }>();
  const c = useColors();
  const { top, bottom } = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const recipe = RECIPE_BY_ID[params.id];
  if (!recipe) return null;
  const last = recipe.steps.length;

  return (
    <View style={[styles.flex, { backgroundColor: c.ground, paddingTop: top + 8, paddingBottom: bottom + 12 }]}>
      <View style={own.head}>
        <View style={styles.row}>
          <T kind="label" style={styles.flex}>
            {recipe.name}
          </T>
          <Button kind="quiet" label="Close" onPress={() => router.back()} />
        </View>
        <Bar share={step / last} />
        <T kind="small">{step === 0 ? 'Get everything ready' : `Step ${step} of ${last}`}</T>
      </View>
      <ScrollView key={step} style={styles.flex} contentContainerStyle={own.body}>
        {step === 0 ? (
          <>
            <T kind="heading">Ingredients</T>
            <Ingredients recipe={recipe} servings={Number(params.servings) || 1} />
            <Allergens recipe={recipe} />
          </>
        ) : (
          <T kind="step">{recipe.steps[step - 1]}</T>
        )}
      </ScrollView>
      <View style={[styles.row, own.foot]}>
        {step > 0 && <Button label="Back" style={styles.flex} onPress={() => setStep(step - 1)} />}
        <Button
          kind="main"
          label={step === 0 ? 'First step' : step === last ? 'Finish' : 'Next step'}
          style={own.next}
          onPress={() => (step === last ? router.back() : setStep(step + 1))}
        />
      </View>
    </View>
  );
}

const own = StyleSheet.create({
  head: { paddingHorizontal: 16, gap: 8 },
  body: { padding: 16, gap: 16 },
  foot: { paddingHorizontal: 16, paddingTop: 12 },
  next: { flex: 2, minHeight: 60 },
});
