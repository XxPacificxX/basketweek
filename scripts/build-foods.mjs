// Turns USDA's branded food download into small files the app can look barcodes up in.
// Get the latest "Branded" CSV zip from https://fdc.nal.usda.gov/download-datasets, then run:
//   node scripts/build-foods.mjs path/to/FoodData_Central_branded_food_csv_<date>.zip
// Each file holds every product whose barcode ends in the same two digits, so asking for a file does not reveal
// which product was scanned.
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';

const zip = process.argv[2];
const OUT = new URL('../public/foods/', import.meta.url);
const ENERGY = '1008'; // USDA's id for calories, given per 100 g or 100 ml.
const UNITS = { g: 'g', grm: 'g', gram: 'g', ml: 'ml', mlt: 'ml' };

/** Calls back with one object per row. Quoted values may hold commas and line breaks. */
async function rows(name, each) {
  const unzip = spawn('unzip', ['-p', zip, `*/${name}`], { stdio: ['ignore', 'pipe', 'inherit'] });
  let columns;
  let text = '';
  for await (const line of createInterface({ input: unzip.stdout, crlfDelay: Infinity })) {
    text = text ? `${text}\n${line}` : line;
    if ((text.split('"').length - 1) % 2) continue;
    const values = [...text.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map((m) =>
      (m[1] ?? m[2]).replaceAll('""', '"'),
    );
    text = '';
    if (columns) each(Object.fromEntries(columns.map((column, i) => [column, values[i] ?? ''])));
    else columns = values;
  }
}

const tidy = (value) => value.replace(/\s+/g, ' ').trim();
/** Labels are often in capitals. Mixed-case text is left as it is. */
const calm = (value) =>
  value === value.toUpperCase()
    ? value.toLowerCase().replace(/(^|[\s(&/-])([a-z])/g, (_, before, letter) => before + letter.toUpperCase())
    : value;

/**
 * USDA stores calories per 100 g, which loses the exact figure on the label. US labels round to the nearest 5 calories up
 * to 50, and to the nearest 10 above that (21 CFR 101.9(c)(1)), so the same rounding brings the label's figure back.
 */
const asLabeled = (kcal) => {
  if (kcal < 5) return 0;
  const step = kcal <= 50 ? 5 : 10;
  return Math.round(kcal / step) * step;
};

const products = new Map();
await rows('branded_food.csv', (row) => {
  const code = row.gtin_upc.replace(/\D/g, '').replace(/^0+/, '');
  const size = Number(row.serving_size);
  const unit = UNITS[row.serving_size_unit.toLowerCase()];
  if (code.length < 6 || code.length > 14 || !unit || !(size > 0 && size <= 2000)) return;
  if (row.market_country && row.market_country !== 'United States') return;
  const date = row.modified_date || row.available_date;
  const other = products.get(code);
  if (other && (other.date > date || (other.date === date && Number(other.id) > Number(row.fdc_id)))) return;
  products.set(code, {
    id: row.fdc_id,
    date,
    size,
    unit,
    brand: row.brand_name === 'NOT A BRANDED ITEM' ? '' : tidy(row.brand_name || row.brand_owner),
    serving: tidy(row.household_serving_fulltext.split('|')[0])
      .toLowerCase()
      .replace(/\bonz\b/, 'oz'),
  });
});

const byId = new Map([...products.values()].map((product) => [product.id, product]));
await Promise.all([
  rows('food.csv', (row) => {
    const product = byId.get(row.fdc_id);
    if (product) product.name = tidy(row.description);
  }),
  rows('food_nutrient.csv', (row) => {
    if (row.nutrient_id !== ENERGY) return;
    const product = byId.get(row.fdc_id);
    if (product && row.amount !== '') product.energy = Number(row.amount);
  }),
]);

const files = new Map();
let count = 0;
for (const [code, { name, brand, energy, size, unit, serving }] of products) {
  // Pure fat has about 900 calories per 100 g, so anything well above that is a data entry mistake.
  if (!name || !(energy >= 0 && energy <= 920)) continue;
  const key = code.slice(-2);
  if (!files.has(key)) files.set(key, {});
  files.get(key)[code] = [
    calm(name).slice(0, 80),
    calm(brand).slice(0, 40),
    asLabeled((energy * size) / 100),
    size,
    unit,
    /\d/.test(serving) ? serving.slice(0, 40) : '',
  ];
  count++;
}
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const [key, foods] of files)
  writeFileSync(new URL(`${key}.json`, OUT), JSON.stringify(foods).replaceAll('],"', '],\n"') + '\n');
console.log(`${count} products in ${files.size} files`);
