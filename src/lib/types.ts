export interface Ingredient {
  name: string;
  /** Empty for things counted whole, such as onions. */
  unit: string;
  /** Weight of one unit. */
  grams: number;
  kcalPer100g: number;
  /** The matching food in USDA FoodData Central. */
  fdcId?: number;
  pack: number;
  packLabel: string;
  price: number;
  /** Set when the price comes from the Bureau of Labor Statistics. */
  priceSource?: 'bls';
  aisle: string;
  allergens: string[];
}

export interface RecipeSource {
  id: string;
  name: string;
  slot: number;
  diet: number;
  minutes: number;
  colors: string[];
  ingredients: Record<string, number>;
  steps: string[];
}

export interface Recipe extends RecipeSource {
  kcal: number;
  contains: string[];
}

export interface Meal {
  id: string;
  portion: number;
  /** Kept meals stay in place when a new week is suggested. */
  kept?: boolean;
}

export type Day = (Meal | null)[];

export interface UserPrice {
  value: number;
  store: string;
  date: string;
}

export interface State {
  calories: number;
  people: number;
  diet: number;
  avoid: string[];
  lowCost: boolean;
  week: Day[];
  favorites: Record<string, boolean>;
  inCart: Record<string, boolean>;
  haveIt: Record<string, boolean>;
  prices: Record<string, UserPrice>;
  extras: { text: string; done: boolean }[];
  hideDone: boolean;
}

export interface Video {
  youtubeId: string;
  title: string;
  channel: string;
  note?: string;
}
