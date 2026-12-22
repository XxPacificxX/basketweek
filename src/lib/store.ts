import { useEffect, useState } from 'preact/hooks';
import { initialState, restore } from './state';
import type { State } from './types';

export { initialState, restore };

const KEY = 'basketweek-1';

let state: State | null = null;
let previous: State | null = null;
const listeners = new Set<() => void>();

const load = () => {
  try {
    return restore(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
  } catch {
    return initialState();
  }
};

export const getState = (): State => (state ??= load());

const set = (next: State) => {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private browsing can block storage. The site still works until the tab closes.
  }
  listeners.forEach((listener) => listener());
};

/** Applies a change to a copy of the state and remembers the version before it for undo. */
export const update = (change: (draft: State) => void) => {
  const draft = structuredClone(getState());
  previous = getState();
  change(draft);
  set(draft);
};
export const undo = () => previous && set(previous);
export const eraseAll = () => set(initialState());

/** Returns the starting state while the page loads, then the saved state. */
export function useStore(): State {
  const [current, setCurrent] = useState<State>(initialState);
  useEffect(() => {
    const sync = () => setCurrent(getState());
    const otherTab = (event: StorageEvent) => {
      if (event.key !== KEY) return;
      state = load();
      sync();
    };
    listeners.add(sync);
    addEventListener('storage', otherTab);
    sync();
    return () => {
      listeners.delete(sync);
      removeEventListener('storage', otherTab);
    };
  }, []);
  return current;
}
