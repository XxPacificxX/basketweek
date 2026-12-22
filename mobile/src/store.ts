import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { initialState, restore } from '@shared/lib/state';
import type { State } from '@shared/lib/types';

const KEY = 'basketweek-1';

let state = initialState();
let previous: State | null = null;
const listeners = new Set<() => void>();

const set = (next: State) => {
  state = next;
  // If the phone is out of space the app still works until it closes.
  AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  listeners.forEach((listener) => listener());
};

/** Reads the saved plan. The app waits for this before it shows anything. */
export const load = async () => {
  try {
    state = restore(JSON.parse((await AsyncStorage.getItem(KEY)) ?? 'null'));
  } catch {
    state = initialState();
  }
};

/** Applies a change to a copy of the state and remembers the version before it for undo. */
export const update = (change: (draft: State) => void) => {
  const draft = structuredClone(state);
  previous = state;
  change(draft);
  set(draft);
};
export const undo = () => previous && set(previous);
export const eraseAll = () => {
  previous = null;
  set(initialState());
};

export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
export const useStore = () => useSyncExternalStore(subscribe, () => state);
