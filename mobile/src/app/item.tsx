import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, View } from 'react-native';
import { INGREDIENTS } from '@shared/data/ingredients';
import { money } from '@shared/lib/format';
import { packPrice } from '@shared/lib/planner';
import { STORES } from '@shared/lib/shopping';
import type { State } from '@shared/lib/types';
import { Field } from '@/components/field';
import { useToast } from '@/components/toast';
import { Button, Page, T, Toggle, styles } from '@/components/ui';
import { update, useStore } from '@/store';

export default function Item() {
  const { item } = useLocalSearchParams<{ item: string }>();
  const state = useStore();
  const say = useToast();
  const own = state.prices[item];
  const [value, setValue] = useState(INGREDIENTS[item] ? packPrice(item, state).toFixed(2) : '');
  const [store, setStore] = useState(own?.store ?? '');
  if (!INGREDIENTS[item]) return null;
  const { name, packLabel, price, priceSource } = INGREDIENTS[item];
  const number = Number(value.replace(',', '.'));
  const valid = value.trim() !== '' && number >= 0 && number <= 500;
  const finish = (edit: (d: State) => void) => {
    update(edit);
    router.back();
    say({ text: 'Price saved', canUndo: true });
  };

  return (
    <Page>
      <Stack.Screen options={{ title: name }} />
      <Toggle
        label="I have this already"
        on={!!state.haveIt[item]}
        onChange={(on) => update((d) => void (d.haveIt[item] = on))}
      />
      <T kind="heading">Price</T>
      <T>
        Price for one{packLabel && ` ${packLabel}`}.{' '}
        {priceSource === 'bls' ? 'The US average was about' : 'Our rough estimate is'} {money(price)}.
      </T>
      <View style={styles.row}>
        <Field
          label="Price you saw ($)"
          inputMode="decimal"
          maxLength={7}
          selectTextOnFocus
          value={value}
          onChangeText={setValue}
        />
        <Field label="Store" maxLength={40} value={store} onChangeText={setStore} />
      </View>
      {own && (
        <T kind="small">
          You saved {money(own.value)}
          {own.store && ` at ${own.store}`} on {own.date}.
        </T>
      )}
      {!valid && <T kind="label">Enter a price from 0 to 500.</T>}
      <Button
        kind="main"
        label="Save price"
        disabled={!valid}
        onPress={() => {
          const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
          finish((d) => void (d.prices[item] = { value: number, store: store.trim(), date }));
        }}
      />
      {own && <Button label="Use the starting price" onPress={() => finish((d) => void delete d.prices[item])} />}
      <T kind="heading">Look it up at a store</T>
      <View style={styles.row}>
        {Object.entries(STORES).map(([shop, link]) => (
          <Button
            key={shop}
            label={shop}
            style={styles.half}
            accessibilityRole="link"
            accessibilityLabel={`Look up ${name} at ${shop}`}
            onPress={() => Linking.openURL(link(name))}
          />
        ))}
      </View>
      <T kind="small">
        These open a search on the store's website. Basketweek is not connected to or endorsed by these stores.
      </T>
    </Page>
  );
}
