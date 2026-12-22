import type { Recipe } from './types';

/** Draws a dish from above in the recipe's own colors. The same recipe always gets the same picture. */
export function plateSvg(recipe: Pick<Recipe, 'id' | 'colors'>): string {
  let seed = [...recipe.id].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) >>> 0, 7);
  const random = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  const [base, first, second] = recipe.colors;
  const n = (value: number) => value.toFixed(1);
  let food = '';
  for (let i = 0; i < 9; i++) {
    const angle = i * 2.4 + random() * 0.5;
    const distance = 9 + i * 2.6;
    const x = 50 + Math.cos(angle) * distance;
    const y = 50 + Math.sin(angle) * distance;
    const size = 5.5 + random() * 2.5;
    food +=
      i % 3 === 2
        ? `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(size + 1)}" ry="${n(size * 0.55)}" fill="${second}" transform="rotate(${n(random() * 180)} ${n(x)} ${n(y)})"/>`
        : `<circle cx="${n(x)}" cy="${n(y)}" r="${n(size)}" fill="${i % 2 ? first : second}"/><circle cx="${n(x - 1.5)}" cy="${n(y - 1.5)}" r="${n(size * 0.45)}" fill="#fff" fill-opacity=".2"/>`;
  }
  return `<svg class="plate" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47" fill="#e3d3da"/><circle cx="50" cy="50" r="45.5" fill="#fff"/><circle cx="50" cy="50" r="38" fill="#eadfe4"/><circle cx="50" cy="51" r="36" fill="${base}"/>${food}</svg>`;
}
