import { useEffect, useState } from 'preact/hooks';
import { INGREDIENTS } from '../data/ingredients';
import { MAX_CALORIES, MIN_CALORIES, PORTIONS, emptyWeek } from './planner';
import { ALLERGENS, RECIPE_BY_ID } from './recipes';
import type { Meal, State } from './types';

const KEY = 'basketweek-1';

export const initialState = (): State => ({
  calories: 2000,
  people: 2,
  diet: 0,
  avoid: [],
  lowCost: false,
  week: emptyWeek(),
  favorites: {},
  inCart: {},
  haveIt: {},
  prices: {},
  extras: [],
  hideDone: false,
});

const isObject = (value: unknown): value is Record<string, any> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const clamp = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
const flags = (value: unknown, known: Record<string, unknown>) =>
  isObject(value)
    ? Object.fromEntries(
        Object.keys(value)
          .filter((k) => value[k] && Object.hasOwn(known, k))
          .map((k) => [k, true]),
      )
    : {};

/** Rebuilds saved data field by field, so old or damaged data never breaks the site. */
export function restore(raw: unknown): State {
  const base = initialState();
  if (!isObject(raw)) return base;
  const meal = (m: unknown): Meal | null =>
    isObject(m) && typeof m.id === 'string' && Object.hasOwn(RECIPE_BY_ID, m.id)
      ? { id: m.id, portion: PORTIONS.includes(m.portion) ? m.portion : 1, ...(m.kept ? { kept: true } : {}) }
      : null;
  return {
    calories: clamp(raw.calories, MIN_CALORIES, MAX_CALORIES, base.calories),
    people: Math.round(clamp(raw.people, 1, 8, base.people)),
    diet: Math.round(clamp(raw.diet, 0, 2, 0)),
    avoid: Array.isArray(raw.avoid) ? ALLERGENS.filter((a) => raw.avoid.includes(a)) : [],
    lowCost: raw.lowCost === true,
    week: base.week.map((day, d) => day.map((_, s) => meal(raw.week?.[d]?.[s]))),
    favorites: flags(raw.favorites, RECIPE_BY_ID),
    inCart: flags(raw.inCart, INGREDIENTS),
    haveIt: flags(raw.haveIt, INGREDIENTS),
    prices: isObject(raw.prices)
      ? Object.fromEntries(
          Object.entries(raw.prices)
            .filter(
              ([k, p]) => Object.hasOwn(INGREDIENTS, k) && isObject(p) && typeof p.value === 'number' && p.value >= 0,
            )
            .map(([k, p]) => [k, { value: p.value, store: String(p.store ?? ''), date: String(p.date ?? '') }]),
        )
      : {},
    extras: Array.isArray(raw.extras)
      ? raw.extras.filter((e) => typeof e?.text === 'string').map((e) => ({ text: e.text, done: e.done === true }))
      : [],
    hideDone: raw.hideDone === true,
  };
}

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
