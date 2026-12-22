import { INGREDIENTS } from '../data/ingredients';
import { packPrice, packsFor } from './planner';
import { RECIPE_BY_ID } from './recipes';
import type { State } from './types';

export const AISLES = ['Produce', 'Meat and fish', 'Dairy and eggs', 'Bakery', 'Frozen', 'Pantry'];

export interface ShoppingItem {
  key: string;
  name: string;
  aisle: string;
  needed: number;
  packs: number;
  toBuy: string;
  cost: number;
}

export function shoppingList(state: State): ShoppingItem[] {
  const needed: Record<string, number> = {};
  for (const meal of state.week.flat()) {
    if (!meal) continue;
    for (const [key, amount] of Object.entries(RECIPE_BY_ID[meal.id].ingredients))
      needed[key] = (needed[key] ?? 0) + amount * meal.portion * state.people;
  }
  return Object.entries(needed)
    .map(([key, amount]) => {
      const { name, aisle, packLabel } = INGREDIENTS[key];
      const packs = packsFor(key, amount);
      const toBuy = packLabel ? `${packs} × ${packLabel}` : `${packs}`;
      return { key, name, aisle, needed: amount, packs, toBuy, cost: packs * packPrice(key, state) };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export const estimatedTotal = (state: State) =>
  shoppingList(state).reduce((sum, item) => sum + (state.haveIt[item.key] ? 0 : item.cost), 0);

/** Plain search links. No prices are read from these sites. */
export const STORES: Record<string, (item: string) => string> = {
  Kroger: (item) => `https://www.kroger.com/search?query=${encodeURIComponent(item)}`,
  Target: (item) => `https://www.target.com/s?searchTerm=${encodeURIComponent(item)}`,
  Walmart: (item) => `https://www.walmart.com/search?q=${encodeURIComponent(item)}`,
};
