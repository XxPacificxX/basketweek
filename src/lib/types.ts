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

/** A packaged food, as its label describes it. */
export interface Food {
  name: string;
  brand: string;
  /** Calories in one serving. */
  kcal: number;
  serving: string;
}

/** Something eaten. Only the phone app keeps a food log. */
export interface LogEntry {
  /** The local date, such as 2026-12-31. */
  date: string;
  name: string;
  /** Calories in one serving. */
  kcal: number;
  servings: number;
  /** Set when a planned meal was logged. */
  recipe?: string;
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
  log: LogEntry[];
  /** Barcodes the person has used, so they work again without a connection. */
  products: Record<string, Food>;
}

export interface Video {
  youtubeId: string;
  title: string;
  channel: string;
  note?: string;
}
