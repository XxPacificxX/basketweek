import { INGREDIENTS } from '../data/ingredients';
import { MAX_FOOD_CALORIES, MAX_SERVINGS } from './foods';
import { MAX_CALORIES, MIN_CALORIES, PORTIONS, emptyWeek } from './planner';
import { ALLERGENS, RECIPE_BY_ID } from './recipes';
import type { Meal, State } from './types';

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
  log: [],
  products: {},
});

const isObject = (value: unknown): value is Record<string, any> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const clamp = (value: unknown, min: number, max: number, fallback: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
const isAmount = (value: unknown) => typeof value === 'number' && value >= 0 && value <= MAX_FOOD_CALORIES;
const flags = (value: unknown, known: Record<string, unknown>) =>
  isObject(value)
    ? Object.fromEntries(
        Object.keys(value)
          .filter((k) => value[k] && Object.hasOwn(known, k))
          .map((k) => [k, true]),
      )
    : {};

/** Rebuilds saved data field by field, so old or damaged data never breaks the site or the app. */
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
    log: Array.isArray(raw.log)
      ? raw.log
          .filter((e) => /^\d{4}-\d\d-\d\d$/.test(e?.date) && typeof e.name === 'string' && isAmount(e.kcal))
          .map((e) => ({
            date: e.date,
            name: e.name,
            kcal: e.kcal,
            servings: clamp(e.servings, 0.25, MAX_SERVINGS, 1),
            ...(Object.hasOwn(RECIPE_BY_ID, e.recipe) ? { recipe: e.recipe } : {}),
          }))
      : [],
    products: isObject(raw.products)
      ? Object.fromEntries(
          Object.entries(raw.products)
            .filter(([code, p]) => /^\d+$/.test(code) && typeof p?.name === 'string' && isAmount(p.kcal))
            .map(([code, p]) => [
              code,
              { name: p.name, brand: String(p.brand ?? ''), kcal: p.kcal, serving: String(p.serving ?? '') },
            ]),
        )
      : {},
  };
}
