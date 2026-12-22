import { INGREDIENTS } from '../data/ingredients';

export const money = (value: number) => `$${value.toFixed(2)}`;
export const number = (value: number) => value.toLocaleString('en-US');

/** Rounds to the nearest quarter, never below a quarter. */
export const fraction = (value: number) => {
  const quarters = Math.max(1, Math.round(value * 4));
  const whole = Math.floor(quarters / 4);
  return `${whole || ''}${['', '¼', '½', '¾'][quarters % 4]}`;
};

const SHORT_UNITS = ['oz', 'tbsp', 'tsp'];

export const amount = (key: string, value: number) => {
  const { unit } = INGREDIENTS[key];
  if (!unit) return fraction(value);
  return `${fraction(value)} ${unit}${value > 1 && !SHORT_UNITS.includes(unit) ? 's' : ''}`;
};
