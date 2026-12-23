import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { INGREDIENTS } from '@shared/data/ingredients';
import { VIDEOS } from '@shared/data/videos';
import { amount } from '@shared/lib/format';
import { allergenText } from '@shared/lib/recipes';
import type { Recipe } from '@shared/lib/types';
import { useColors } from '@/theme';
import { Button, Plate, T, styles } from './ui';

/** Joins short facts on one line. A fact never splits across two lines. */
export const facts = (...parts: (string | false)[]) =>
  parts
    .filter((part) => part !== false)
    .map((part) => part.replaceAll(' ', '\u00a0'))
    .join(' · ');

export function Ingredients({ recipe, servings }: { recipe: Recipe; servings: number }) {
  const c = useColors();
  return (
    <View>
      {Object.entries(recipe.ingredients).map(([key, value]) => (
        <View key={key} accessible style={[own.ingredient, { borderColor: c.line }]}>
          <T style={styles.flex}>{INGREDIENTS[key].name}</T>
          <T>{amount(key, value * servings)}</T>
        </View>
      ))}
    </View>
  );
}

export function Method({ recipe }: { recipe: Recipe }) {
  return (
    <View style={own.steps}>
      {recipe.steps.map((step, i) => (
        <View key={step} accessible style={own.step}>
          <T kind="label" style={own.number}>
            {i + 1}
          </T>
          <T style={styles.flex}>{step}</T>
        </View>
      ))}
    </View>
  );
}

export const Allergens = ({ recipe }: { recipe: Recipe }) => (
  <T>{allergenText(recipe)} Brands vary, so always check the labels.</T>
);

/** Opens YouTube outside the app, and only when the person taps the button. */
export function RecipeVideo({ recipe }: { recipe: Recipe }) {
  const video = VIDEOS[recipe.id];
  if (!video) return null;
  return (
    <>
      <T kind="heading">Watch a similar recipe</T>
      <T>
        {video.title} by {video.channel}, on YouTube.
        {video.note && ` How it differs: ${video.note}`}
      </T>
      <Button
        label="Open video in YouTube"
        accessibilityRole="link"
        icon={{ ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }}
        onPress={() => Linking.openURL(`https://www.youtube.com/watch?v=${video.youtubeId}`)}
      />
      <T kind="small">
        This video is by another cook and may use other ingredients or amounts. Follow the recipe, cooking temperatures
        and allergens on this page. YouTube may collect data about you.
      </T>
    </>
  );
}

export function RecipeRow({
  recipe,
  above,
  details,
  onPress,
}: {
  recipe: Recipe;
  above?: string;
  details: string;
  onPress: () => void;
}) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [own.tile, { backgroundColor: c.soft }, pressed && styles.faded]}
    >
      <Plate recipe={recipe} size={64} />
      <View style={styles.flex}>
        {above && <T kind="small">{above}</T>}
        <T kind="label">{recipe.name}</T>
        <T kind="small">{details}</T>
      </View>
    </Pressable>
  );
}

const own = StyleSheet.create({
  ingredient: { flexDirection: 'row', gap: 12, borderTopWidth: 1, paddingVertical: 10 },
  steps: { gap: 12 },
  step: { flexDirection: 'row', gap: 12 },
  number: { width: 20, lineHeight: 24 },
  tile: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 10, borderRadius: 28, minHeight: 84 },
});
