# Basketweek

Plan the week. Shop one list. A free weekly meal planner that turns meals or a calorie target into recipes and one
shopping list with an estimated cost.

## Run it

```sh
npm install
npm run dev      # local site at http://localhost:4321
npm test         # planning, shopping list and saved data tests
npm run build    # type check, then build the site into dist/
```

`dist/` is a plain static site, so any static host works. Set `SITE_URL` to the public address when building.

## How it is organized

- `src/data/` holds the ingredients and recipes. Amounts are for one serving.
- `src/lib/` holds the planning, shopping list and saved data logic. It has no page code, so a phone app can reuse it.
- `src/components/` holds the interactive parts, built with Preact.
- `src/pages/` holds the pages, built with Astro. Each recipe gets its own page.
- `public/sw.js` keeps the site working offline.

Everything a person enters stays in their browser. There is no server, account or tracking.

## Before launch

- Replace the estimated calories in `src/data/ingredients.ts` with USDA FoodData Central values.
- Replace the estimated prices with sourced ones where possible, and update the date on the shopping list and `/about`.
- Cook and check every recipe.
- Have the privacy page and the store links reviewed.
