# Basketweek

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/logo/basketweek-logo-light.svg">
  <img src="brand/logo/basketweek-logo-color.svg" alt="Basketweek logo" width="320">
</picture>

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
- `src/lib/` holds the planning, shopping list and saved data logic. It has no page code, and the phone app reuses it.
- `src/components/` holds the interactive parts, built with Preact.
- `src/pages/` holds the pages, built with Astro. Each recipe gets its own page.
- `mobile/` holds the iPhone and Android app. See its own README.
- `brand/` holds the [brand guide](brand/brand-guide.md), color and type tokens, fonts, screens and every logo file.
- `docs/` holds the [project documents](docs/README.md): the outline, the video list, and the legal and safety findings.
- `public/foods/` holds the packaged foods that the phone app looks barcodes up in, made by `scripts/build-foods.mjs`.
- `public/sw.js` keeps the site working offline.

Everything a person enters stays in their browser. There is no server, account or tracking.

## Install the Android app

The install file is in the [android-install-file branch](https://github.com/XxPacificxX/basketweek/tree/android-install-file/install),
kept apart because of its size. It is a test copy, not a Google Play version.

## Before launch

- Check the prices in `src/data/ingredients.ts` that are not marked `bls`. They are rough estimates.
- When prices change, update the dates on the shopping list and `/about`.
- Cook and check every recipe.
- Have the privacy page and the store links reviewed.
