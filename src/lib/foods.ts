import type { Food, LogEntry } from './types';

export const LOG_DAYS = 31;
export const MAX_SERVINGS = 20;
export const MAX_FOOD_CALORIES = 5000;

/** The local date as 2026-12-31, which sorts and compares as text. */
export const dateKey = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

export const daysBefore = (days: number, from = new Date()) =>
  new Date(from.getFullYear(), from.getMonth(), from.getDate() - days);

/** The last digit of every barcode is worked out from the others, which catches typing mistakes. */
const isBarcode = (digits: string) => {
  const sum = [...digits.padStart(14, '0')].reduce((total, digit, i) => total + Number(digit) * (i % 2 ? 1 : 3), 0);
  return Number(digits) > 0 && sum % 10 === 0;
};

/** Small packs print a shortened UPC. This writes out the full one. */
const lengthen = (short: string) => {
  const [system, a, b, c, d, e, last, check] = short;
  const middle =
    last <= '2'
      ? `${a}${b}${last}0000${c}${d}${e}`
      : last === '3'
        ? `${a}${b}${c}00000${d}${e}`
        : last === '4'
          ? `${a}${b}${c}${d}00000${e}`
          : `${a}${b}${c}${d}${e}0000${last}`;
  return system + middle + check;
};

/** The product codes a barcode could stand for, without leading zeros. Empty when the number has a mistake in it. */
export const productCodes = (text: string): string[] => {
  const digits = text.replace(/\D/g, '');
  if (![8, 12, 13, 14].includes(digits.length)) return [];
  const codes = digits.length === 8 && digits[0] <= '1' ? [digits, lengthen(digits)] : [digits];
  return codes.filter(isBarcode).map((code) => code.replace(/^0+/, ''));
};

/** The file a product is in. Thousands of products share it, so asking for it does not show which one was scanned. */
export const foodFile = (code: string) => `${code.slice(-2)}.json`;

type Row = [name: string, brand: string, kcal: number, size: number, unit: string, serving: string];
export const readFood = (file: Record<string, Row>, code: string): Food | null => {
  if (!Object.hasOwn(file, code)) return null;
  const [name, brand, kcal, size, unit, serving] = file[code];
  const weight = `${Math.round(size * 10) / 10} ${unit}`;
  // Many labels already give the weight, as in "1 can (355 ml)".
  const given = serving.includes(String(Math.round(size)));
  return { name, brand, kcal, serving: given ? serving : [serving, weight].filter(Boolean).join(', ') };
};

export const entryCalories = (entry: LogEntry) => Math.round(entry.kcal * entry.servings);
export const loggedCalories = (log: LogEntry[], date: string) =>
  log.reduce((sum, entry) => sum + (entry.date === date ? entryCalories(entry) : 0), 0);

/** Adds an entry and lets go of days that are over a month old. */
export const addEntry = (log: LogEntry[], entry: LogEntry, today = new Date()) => {
  const oldest = dateKey(daysBefore(LOG_DAYS, today));
  return [...log.filter((other) => other.date >= oldest), entry];
};

/** The latest different foods, without recipes, to add again. */
export const recentFoods = (log: LogEntry[], count = 5) =>
  [...new Map(log.filter((entry) => !entry.recipe).map((entry) => [`${entry.name} ${entry.kcal}`, entry])).values()]
    .reverse()
    .slice(0, count);
