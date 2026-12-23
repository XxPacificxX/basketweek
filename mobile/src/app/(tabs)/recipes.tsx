import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { DIETS, RECIPES, SLOTS, fits, matches } from '@shared/lib/recipes';
import { Input } from '@/components/field';
import { facts } from '@/components/recipe';
import { Band, Frame, Chip, Plate, T, Toggle, styles } from '@/components/ui';
import { useStore } from '@/store';
import { useColors } from '@/theme';

export default function Recipes() {
  const { favorites, avoid } = useStore();
  const c = useColors();
  const [query, setQuery] = useState('');
  const [slot, setSlot] = useState<number | null>(null);
  const [diet, setDiet] = useState(0);
  const [quick, setQuick] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hideAvoided, setHideAvoided] = useState(true);
  const list = RECIPES.filter(
    (r) =>
      matches(r, query) &&
      (slot === null || r.slot === slot) &&
      fits(r, { diet, avoid: hideAvoided ? avoid : [] }) &&
      (!quick || r.minutes <= 20) &&
      (!saved || favorites[r.id]),
  );
  return (
    <Frame band>
      <FlatList
        style={{ backgroundColor: c.ground }}
        data={list}
        keyExtractor={(r) => r.id}
        numColumns={2}
        columnWrapperStyle={own.columns}
        contentContainerStyle={own.list}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={own.header}>
            <Band>
              <T kind="title" color={c.onHeader}>
                Recipes
              </T>
              <Input
                accessibilityLabel="Search recipes"
                placeholder="Search meals or ingredients"
                value={query}
                onChangeText={setQuery}
                style={{ borderColor: c.ground }}
              />
            </Band>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={own.filters}>
              <Chip label="All" on={slot === null} onPress={() => setSlot(null)} />
              {SLOTS.map((name, i) => (
                <Chip key={name} label={name} on={slot === i} onPress={() => setSlot(i)} />
              ))}
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={own.filters}>
              <Chip label="Favorites" on={saved} onPress={() => setSaved(!saved)} />
              <Chip label="20 min or less" on={quick} onPress={() => setQuick(!quick)} />
              {DIETS.slice(1).map((name, i) => (
                <Chip key={name} label={name} on={diet === i + 1} onPress={() => setDiet(diet === i + 1 ? 0 : i + 1)} />
              ))}
            </ScrollView>
            <View style={own.count}>
              {avoid.length > 0 && (
                <Toggle label={`Leave out ${avoid.join(', ')}`} on={hideAvoided} onChange={setHideAvoided} />
              )}
              <T kind="small">
                {list.length} {list.length === 1 ? 'recipe' : 'recipes'}
              </T>
            </View>
          </View>
        }
        ListEmptyComponent={
          <T style={own.count}>
            {saved && !Object.keys(favorites).length
              ? 'You have no favorites yet. Open a recipe and save it.'
              : 'No recipes match. Try another word or meal type.'}
          </T>
        }
        renderItem={({ item: r }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: r.id } })}
            style={({ pressed }) => [own.card, { backgroundColor: c.soft }, pressed && styles.faded]}
          >
            <Plate recipe={r} size={116} />
            <View style={own.cardText}>
              <T kind="label">{r.name}</T>
              <T kind="small">{facts(`${r.kcal} cal`, `${r.minutes} min`, !!favorites[r.id] && 'Favorite')}</T>
            </View>
          </Pressable>
        )}
      />
    </Frame>
  );
}

const own = StyleSheet.create({
  list: { paddingBottom: 24, gap: 10 },
  columns: { gap: 10, paddingHorizontal: 16 },
  header: { gap: 10 },
  filters: { gap: 8, paddingHorizontal: 16 },
  count: { paddingHorizontal: 16 },
  // Half the row, so a single card on the last row does not stretch.
  card: { flex: 1, maxWidth: '49%', borderRadius: 28, padding: 14, alignItems: 'center', gap: 8 },
  cardText: { alignSelf: 'stretch', gap: 2 },
});
