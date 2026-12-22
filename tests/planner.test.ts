import { describe, expect, it } from 'vitest';
import { INGREDIENTS } from '../src/data/ingredients';
import { VIDEOS } from '../src/data/videos';
import { amount, fraction } from '../src/lib/format';
import { MIN_CALORIES, dayCalories, suggestAnother, suggestWeek } from '../src/lib/planner';
import { ALLERGENS, RECIPES, RECIPE_BY_ID, fits, listText } from '../src/lib/recipes';
import { AISLES, estimatedTotal, shoppingList } from '../src/lib/shopping';
import { initialState, restore } from '../src/lib/store';
import type { State } from '../src/lib/types';

const seeded = (seed: number) => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
const plan = (changes: Partial<State> = {}, seed = 1): State => {
  const state = { ...initialState(), ...changes };
  return { ...state, week: suggestWeek(state, seeded(seed)) };
};

describe('data', () => {
  it('uses only known ingredients, aisles and allergens', () => {
    for (const recipe of RECIPES) {
      for (const key in recipe.ingredients) expect(INGREDIENTS[key], `${recipe.id}: ${key}`).toBeDefined();
      expect(recipe.steps.length).toBeGreaterThan(0);
    }
    for (const item of Object.values(INGREDIENTS)) {
      expect(AISLES).toContain(item.aisle);
      for (const allergen of item.allergens) expect(ALLERGENS).toContain(allergen);
    }
  });

  it('has a USDA source for every ingredient except oat milk', () => {
    const missing = Object.keys(INGREDIENTS).filter((key) => !INGREDIENTS[key].fdcId);
    expect(missing).toEqual(['oatmilk']);
  });

  it('has one valid, unshared video for every recipe', () => {
    expect(Object.keys(VIDEOS).sort()).toEqual(RECIPES.map((r) => r.id).sort());
    const ids = Object.values(VIDEOS).map((v) => v.youtubeId);
    for (const id of ids) expect(id).toMatch(/^[\w-]{11}$/);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every recipe a believable calorie count', () => {
    const range = [
      [300, 650],
      [350, 700],
      [450, 850],
      [80, 350],
    ];
    for (const r of RECIPES) {
      expect(r.kcal, r.id).toBeGreaterThanOrEqual(range[r.slot][0]);
      expect(r.kcal, r.id).toBeLessThanOrEqual(range[r.slot][1]);
    }
  });

  it('never marks a recipe with animal products as vegan or meat as vegetarian', () => {
    const meat = ['chicken', 'salmon', 'beef', 'turkey', 'shrimp', 'tuna'];
    for (const recipe of RECIPES) {
      const keys = Object.keys(recipe.ingredients);
      if (recipe.diet >= 1)
        expect(
          keys.filter((k) => meat.includes(k)),
          recipe.id,
        ).toEqual([]);
      if (recipe.diet === 2)
        expect(
          recipe.contains.filter((a) => ['milk', 'eggs', 'fish', 'shellfish'].includes(a)),
          recipe.id,
        ).toEqual([]);
    }
  });

  it('gives a safe temperature for every recipe with meat or fish', () => {
    for (const recipe of RECIPES.filter((r) => r.diet === 0 && !('tuna' in r.ingredients)))
      expect(recipe.steps.join(' '), recipe.id).toMatch(/°F/);
  });
});

describe('suggestWeek', () => {
  it.each([1200, 1500, 2000, 2800, 3500])('averages close to %i calories and stays above the minimum', (calories) => {
    const { week } = plan({ calories });
    const days = week.map(dayCalories);
    expect(Math.min(...days)).toBeGreaterThanOrEqual(MIN_CALORIES);
    expect(Math.abs(days.reduce((a, b) => a + b) / 7 - calories)).toBeLessThan(calories * 0.05);
  });

  it('respects diet and foods to avoid', () => {
    const state = plan({ diet: 2, avoid: ['wheat', 'peanuts', 'tree nuts', 'soybeans', 'sesame'] });
    const meals = state.week.flat();
    expect(meals.every(Boolean)).toBe(true);
    for (const meal of meals) expect(fits(RECIPE_BY_ID[meal!.id], state)).toBe(true);
  });

  it('leaves kept meals alone unless they no longer fit', () => {
    const first = plan();
    first.week[2][2] = { id: 'lemon-salmon-with-broccoli', portion: 1.5, kept: true };
    expect(suggestWeek(first, seeded(5))[2][2]).toEqual(first.week[2][2]);
    expect(suggestWeek({ ...first, diet: 2 }, seeded(5))[2][2]!.id).not.toBe('lemon-salmon-with-broccoli');
  });

  it('costs less on average with the low cost setting', () => {
    const average = (lowCost: boolean) =>
      [1, 2, 3, 4, 5].reduce((sum, seed) => sum + estimatedTotal(plan({ lowCost }, seed)), 0) / 5;
    expect(average(true)).toBeLessThan(average(false) * 0.85);
  });

  it('swaps one meal for a different one', () => {
    const state = plan();
    expect(suggestAnother(state, 0, 2, seeded(3))!.id).not.toBe(state.week[0][2]!.id);
  });
});

describe('shoppingList', () => {
  it('combines ingredients, scales them and rounds up to whole packs', () => {
    const state = initialState();
    state.week[0][0] = { id: 'spinach-tomato-scramble', portion: 1 };
    state.week[1][0] = { id: 'spinach-tomato-scramble', portion: 2 };
    const eggs = shoppingList(state).find((item) => item.key === 'egg')!;
    expect(eggs.needed).toBe(18);
    expect(eggs.packs).toBe(2);
    const before = estimatedTotal(state);
    state.haveIt.egg = true;
    expect(estimatedTotal(state)).toBeCloseTo(before - eggs.cost);
    state.haveIt = {};
    state.prices.egg = { value: 10, store: '', date: '' };
    expect(estimatedTotal(state)).toBeCloseTo(before - eggs.cost + 20);
  });
});

describe('saved data', () => {
  it('survives damaged or old data', () => {
    for (const bad of [
      null,
      5,
      'x',
      [],
      { week: 'no' },
      { week: [[{ id: 'gone' }]], prices: { egg: null }, extras: [null] },
    ])
      expect(restore(bad)).toEqual(initialState());
    expect(restore({ calories: 100, people: 99 })).toMatchObject({ calories: 1200, people: 8 });
    expect(restore({ favorites: { constructor: true } }).favorites).toEqual({});
  });
  it('round-trips a full plan', () => {
    const state = plan({ avoid: ['milk'], extras: [{ text: 'Soap', done: true }] });
    expect(restore(JSON.parse(JSON.stringify(state)))).toEqual(state);
  });
});

describe('format', () => {
  it('joins lists the way the browser does', () => {
    const list = new Intl.ListFormat('en-US');
    for (const items of [['milk'], ['milk', 'eggs'], ['milk', 'eggs', 'wheat'], ['a', 'b', 'c', 'd']])
      expect(listText(items)).toBe(list.format(items));
  });

  it('writes amounts people can measure', () => {
    expect([0.1, 0.5, 1, 1.26, 2.75].map(fraction)).toEqual(['¼', '½', '1', '1¼', '2¾']);
    expect(amount('oats', 2)).toBe('2 cups');
    expect(amount('soy', 2)).toBe('2 tbsp');
    expect(amount('onion', 1.5)).toBe('1½');
  });
});
