import { INGREDIENTS } from '../data/ingredients';
import { RECIPE_SOURCES } from '../data/recipes';
import type { Recipe, State } from './types';

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const SLOTS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
export const DIETS = ['Everything', 'Vegetarian', 'Vegan'];
export const ALLERGENS = ['milk', 'eggs', 'fish', 'shellfish', 'tree nuts', 'peanuts', 'wheat', 'soybeans', 'sesame'];

/** Calories in one unit of an ingredient. */
export const ingredientCalories = (key: string) => (INGREDIENTS[key].kcalPer100g * INGREDIENTS[key].grams) / 100;

export const RECIPES: Recipe[] = RECIPE_SOURCES.map((recipe) => {
  const parts = Object.entries(recipe.ingredients);
  return {
    ...recipe,
    kcal: Math.round(parts.reduce((sum, [key, amount]) => sum + ingredientCalories(key) * amount, 0)),
    contains: ALLERGENS.filter((a) => parts.some(([key]) => INGREDIENTS[key].allergens.includes(a))),
  };
});

export const RECIPE_BY_ID: Record<string, Recipe> = Object.fromEntries(RECIPES.map((r) => [r.id, r]));

export const fits = (recipe: Recipe, state: Pick<State, 'diet' | 'avoid'>) =>
  recipe.diet >= state.diet && !state.avoid.some((a) => recipe.contains.includes(a));

export const matches = (recipe: Recipe, query: string) => {
  const names = Object.keys(recipe.ingredients).map((key) => INGREDIENTS[key].name);
  return [recipe.name, ...names].join(' ').toLowerCase().includes(query.trim().toLowerCase());
};

export const allergenText = (recipe: Recipe) =>
  recipe.contains.length
    ? `Contains ${new Intl.ListFormat('en-US').format(recipe.contains)}.`
    : 'No major allergens listed in these ingredients.';
