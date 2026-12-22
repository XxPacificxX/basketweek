import { INGREDIENTS } from '../data/ingredients';
import { DAYS, RECIPES, RECIPE_BY_ID, SLOTS, fits } from './recipes';
import type { Day, Meal, Recipe, State } from './types';

export const MIN_CALORIES = 1200;
export const MAX_CALORIES = 4000;
export const LOW_CALORIES = 1500;
export const PORTIONS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25];

const TRIES_PER_DAY = 500;

export const emptyWeek = (): Day[] => DAYS.map(() => SLOTS.map(() => null));
export const mealCalories = (meal: Meal | null) => (meal ? Math.round(RECIPE_BY_ID[meal.id].kcal * meal.portion) : 0);
export const dayCalories = (day: Day) => day.reduce((sum, meal) => sum + mealCalories(meal), 0);
export const averageCalories = (week: Day[]) => {
  const planned = week.filter((day) => day.some(Boolean));
  return planned.length ? Math.round(planned.reduce((sum, d) => sum + dayCalories(d), 0) / planned.length) : 0;
};

export const packPrice = (key: string, state: Pick<State, 'prices'>) =>
  state.prices[key]?.value ?? INGREDIENTS[key].price;
export const packsFor = (key: string, amount: number) => Math.ceil(amount / INGREDIENTS[key].pack - 1e-6);

/**
 * Fills the week around any kept meals. Each day tries random combinations and keeps the one that best
 * balances the calorie target, normal portions, variety, favorites and the extra grocery cost.
 */
export function suggestWeek(state: State, random: () => number = Math.random): Day[] {
  const pools = SLOTS.map((_, slot) => RECIPES.filter((r) => r.slot === slot && fits(r, state)));
  const timesUsed: Record<string, number> = {};
  const needed: Record<string, number> = {};

  const addToTotals = (meal: Meal) => {
    timesUsed[meal.id] = (timesUsed[meal.id] ?? 0) + 1;
    for (const [key, amount] of Object.entries(RECIPE_BY_ID[meal.id].ingredients))
      needed[key] = (needed[key] ?? 0) + amount * meal.portion * state.people;
  };

  const addedCostPerPerson = (recipes: Recipe[], portion: number) => {
    const extra: Record<string, number> = {};
    for (const recipe of recipes)
      for (const [key, amount] of Object.entries(recipe.ingredients))
        extra[key] = (extra[key] ?? 0) + amount * portion * state.people;
    let cost = 0;
    for (const key in extra) {
      if (state.haveIt[key]) continue;
      const before = needed[key] ?? 0;
      cost += (packsFor(key, before + extra[key]) - packsFor(key, before)) * packPrice(key, state);
    }
    return cost / state.people;
  };

  const keptWeek = state.week.map((day) =>
    day.map((meal) => (meal?.kept && fits(RECIPE_BY_ID[meal.id], state) ? meal : null)),
  );
  keptWeek.flat().forEach((meal) => meal && addToTotals(meal));

  return keptWeek.map((kept) => {
    const keptCalories = dayCalories(kept);
    let best: Day = kept;
    let bestScore = Infinity;

    for (let i = 0; i < TRIES_PER_DAY; i++) {
      const picks = kept.map((meal, slot) =>
        meal || !pools[slot].length ? null : pools[slot][Math.floor(random() * pools[slot].length)],
      );
      const recipes = picks.filter((r): r is Recipe => r !== null);
      const calories = recipes.reduce((sum, r) => sum + r.kcal, 0);
      const taste = recipes.reduce(
        (sum, r) => sum + (timesUsed[r.id] ?? 0) ** 2 * (state.lowCost ? 25 : 70) - (state.favorites[r.id] ? 60 : 0),
        0,
      );
      for (const portion of PORTIONS.slice(1)) {
        const total = keptCalories + calories * portion;
        let score = Math.abs(total - state.calories) + Math.abs(portion - 1) * 160 + taste;
        if (total < MIN_CALORIES) score += 5000;
        if (score >= bestScore) continue;
        score += addedCostPerPerson(recipes, portion) * (state.lowCost ? 40 : 3);
        if (score >= bestScore) continue;
        bestScore = score;
        best = kept.map((meal, slot) => meal ?? (picks[slot] ? { id: picks[slot].id, portion } : null));
      }
    }
    best.forEach((meal, slot) => meal && !kept[slot] && addToTotals(meal));
    return best;
  });
}

/** Another recipe for one meal, sized to about the same calories. Null when nothing else fits. */
export function suggestAnother(state: State, day: number, slot: number, random = Math.random): Meal | null {
  const current = state.week[day][slot];
  const options = RECIPES.filter((r) => r.slot === slot && fits(r, state) && r.id !== current?.id);
  if (!options.length) return null;
  const planned = new Set(state.week.flat().map((meal) => meal?.id));
  const fresh = options.filter((r) => !planned.has(r.id));
  const pool = fresh.length ? fresh : options;
  const recipe = pool[Math.floor(random() * pool.length)];
  const wanted = current ? mealCalories(current) / recipe.kcal : 1;
  return { id: recipe.id, portion: Math.min(2.25, Math.max(0.5, Math.round(wanted * 4) / 4)) };
}
