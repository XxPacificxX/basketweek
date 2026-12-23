import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, SectionList, Share, StyleSheet, View } from 'react-native';
import { amount, money } from '@shared/lib/format';
import { AISLES, shoppingList, type ShoppingItem } from '@shared/lib/shopping';
import { Input } from '@/components/field';
import { useToast } from '@/components/toast';
import { Band, Frame, Bar, Button, CheckBox, T, Toggle, styles } from '@/components/ui';
import { update, useStore } from '@/store';
import { useColors } from '@/theme';

type Row = { kind: 'item'; item: ShoppingItem } | { kind: 'extra'; text: string; done: boolean; index: number };

const tick = () => Haptics.selectionAsync().catch(() => {});

export default function Shopping() {
  const state = useStore();
  const c = useColors();
  const say = useToast();
  const [extra, setExtra] = useState('');

  const items = shoppingList(state);
  const toBuy = items.filter((item) => !state.haveIt[item.key]);
  const total = toBuy.reduce((sum, item) => sum + item.cost, 0);
  const done = toBuy.filter((item) => state.inCart[item.key]).length + state.extras.filter((e) => e.done).length;
  const count = toBuy.length + state.extras.length;

  const sections: { title: string; data: Row[] }[] = AISLES.map((aisle) => ({
    title: aisle,
    data: items
      .filter((item) => item.aisle === aisle && !(state.hideDone && state.inCart[item.key]))
      .map((item) => ({ kind: 'item' as const, item })),
  }));
  sections.push({
    title: 'Your extras',
    data: state.extras
      .map((e, index) => ({ kind: 'extra' as const, ...e, index }))
      .filter((e) => !(state.hideDone && e.done)),
  });

  const share = async () => {
    const lines = [...toBuy.map((i) => `${i.name}, ${i.toBuy}`), ...state.extras.map((e) => e.text)];
    try {
      await Share.share({ title: 'Shopping list', message: lines.join('\n') });
      if (Platform.OS === 'web') say({ text: 'List copied' });
    } catch (error) {
      if (Platform.OS !== 'web' || (error as Error).name !== 'AbortError')
        say({ text: 'The list could not be shared. Try again.' });
    }
  };
  const addExtra = () => {
    if (!extra.trim()) return;
    update((d) => void d.extras.push({ text: extra.trim(), done: false }));
    setExtra('');
  };

  return (
    <Frame band>
      <SectionList
        style={{ backgroundColor: c.ground }}
        contentContainerStyle={own.list}
        contentInsetAdjustmentBehavior="automatic"
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        stickySectionHeadersEnabled={false}
        sections={sections.filter((s) => s.data.length)}
        keyExtractor={(row) => (row.kind === 'item' ? row.item.key : `extra-${row.index}`)}
        ListHeaderComponent={
          <View>
            <Band>
              <T color={c.onHeader} kind="label">
                Estimated total
              </T>
              <T kind="total" color={c.onHeader}>
                {money(total)}
              </T>
              <T kind="small" color={c.onHeaderMuted}>
                Whole packs for {state.people} {state.people === 1 ? 'person' : 'people'}. These are estimates, so store
                prices will differ.{state.extras.length > 0 && ' Your extras are not included.'}
              </T>
              <View style={styles.wrap}>
                <Button kind="main" label="Share list" disabled={!count} onPress={share} style={styles.flex} />
                <Button kind="onHeader" label="About prices" onPress={() => router.push('/about')} />
              </View>
            </Band>
            <View style={own.top}>
              {count > 0 && (
                <>
                  <Bar share={done / count} />
                  <T>
                    {done} of {count} in your cart
                  </T>
                  <Toggle
                    label="Hide items in the cart"
                    on={state.hideDone}
                    onChange={(on) => update((d) => void (d.hideDone = on))}
                  />
                </>
              )}
              {!items.length && (
                <View style={[own.empty, { backgroundColor: c.soft }]}>
                  <T>Add meals to your week and their ingredients appear here.</T>
                  <Button label="Plan your week" onPress={() => router.navigate('/')} />
                </View>
              )}
            </View>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <T kind="heading" style={own.section}>
            {section.title}
          </T>
        )}
        renderItem={({ item: row }) => {
          const isItem = row.kind === 'item';
          const key = isItem ? row.item.key : '';
          const name = isItem ? row.item.name : row.text;
          const have = isItem && !!state.haveIt[key];
          const checked = isItem ? !!state.inCart[key] : row.done;
          const seen = isItem ? state.prices[key] : undefined;
          const struck = checked && { textDecorationLine: 'line-through' as const, color: c.muted };
          return (
            <View style={[own.row, { borderColor: c.line }]}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked }}
                accessibilityLabel={isItem ? `${name}, ${row.item.toBuy}` : name}
                style={own.tick}
                onPress={() => {
                  tick();
                  update((d) => {
                    if (isItem) d.inCart[key] = !checked;
                    else d.extras[row.index].done = !checked;
                  });
                }}
              >
                <CheckBox on={checked} />
                <View style={styles.flex}>
                  <T kind="label" style={struck}>
                    {isItem ? `${name}, ${row.item.toBuy}` : name}
                  </T>
                  {isItem && (
                    <T kind="small">
                      {have ? 'You have this' : `Recipes use ${amount(key, row.item.needed)}`}
                      {seen && ` · your price${seen.store ? ` at ${seen.store}` : ''}`}
                    </T>
                  )}
                </View>
              </Pressable>
              {isItem ? (
                <Button
                  kind="quiet"
                  style={own.price}
                  label={have ? 'Have it' : money(row.item.cost)}
                  accessibilityLabel={`${name}, ${have ? 'you have this' : money(row.item.cost)}. Change price or mark as something you have`}
                  onPress={() => router.push({ pathname: '/item', params: { item: key } })}
                />
              ) : (
                <Button
                  kind="quiet"
                  style={own.price}
                  label="Remove"
                  accessibilityLabel={`Remove ${name}`}
                  onPress={() => {
                    update((d) => void d.extras.splice(row.index, 1));
                    say({ text: 'Item removed', canUndo: true });
                  }}
                />
              )}
            </View>
          );
        }}
        ListFooterComponent={
          <View style={own.top}>
            <T kind="label">Add something else</T>
            <View style={styles.row}>
              <Input
                accessibilityLabel="Add something else"
                placeholder="Paper towels"
                maxLength={60}
                value={extra}
                onChangeText={setExtra}
                onSubmitEditing={addExtra}
                submitBehavior="submit"
                style={styles.flex}
              />
              <Button label="Add" onPress={addExtra} />
            </View>
          </View>
        }
      />
    </Frame>
  );
}

const own = StyleSheet.create({
  list: { paddingBottom: 32 },
  top: { padding: 16, gap: 8 },
  empty: { padding: 20, borderRadius: 28, gap: 12 },
  section: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, borderTopWidth: 1, marginHorizontal: 16 },
  // Lines the text up with the end of the row, not the edge of the button.
  price: { marginRight: -8 },
  tick: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 8 },
});
