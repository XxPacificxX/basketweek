import { useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { addEntry, dateKey, foodFile, readFood } from '@shared/lib/foods';
import type { Food, LogEntry } from '@shared/lib/types';
import { update } from '@/store';

/** The packaged food files are part of the website. Released apps keep using this address, so it must keep working. */
const FILES = process.env.EXPO_PUBLIC_FOOD_FILES ?? 'https://basketweek.michaelkoppelmann20.workers.dev/foods/';

/** Looks each code up in turn. Gives null when USDA does not list the product, and throws without a connection. */
export async function findFood(codes: string[]): Promise<{ code: string; food: Food } | null> {
  for (const code of codes) {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 15000);
    try {
      const response = await fetch(FILES + foodFile(code), { signal: stop.signal });
      if (!response.ok) throw new Error(`Food file answered ${response.status}`);
      const food = readFood(await response.json(), code);
      if (food) return { code, food };
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

/** Logs something eaten, and keeps a scanned product so its barcode works again without a connection. */
export const log = (entry: LogEntry, product?: { code: string; food: Food }) =>
  update((d) => {
    d.log = addEntry(d.log, entry);
    if (product) d.products[product.code] = product.food;
  });

const onOpen = (listener: () => void) => {
  const subscription = AppState.addEventListener('change', listener);
  return () => subscription.remove();
};
/** Today's date, checked again when the app is reopened, because it may stay open past midnight. */
export const useToday = () => useSyncExternalStore(onOpen, () => dateKey(new Date()));
