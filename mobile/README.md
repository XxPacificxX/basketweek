# Basketweek phone app

The iPhone and Android app, built with Expo and React Native. It uses the website's planning logic, ingredients, recipes
and videos straight from `../src/lib` and `../src/data`, so a recipe or price fixed there is fixed in both.

## Run it

```sh
npm install
npm run check    # type check
npm start        # scan the code with the Expo Go app to open it on a phone
```

The planning logic is tested from the repository root with `npm test`.

## How it is organized

- `src/app/` holds the screens. Each file is one screen, and `(tabs)` holds the four main tabs.
- `src/components/` holds shared parts, in the brand's colors and type.
- `src/store.ts` saves the plan on the phone. It uses the same format as the website.
- `src/reminder.ts` sets the weekly reminder on the phone itself.
- `src/app/(tabs)/_layout.web.tsx` is only for previewing in a browser. Phones use their own tab bar.

The `ios/` and `android/` folders are generated from `app.json` and are not saved in the repository.

## Before release

- Settle the app's permanent id, `com.basketweek.app` in `app.json`. It cannot change once the app is in a store.
- Test on a real iPhone and a real Android phone, including the reminder, sharing and large text.
- Add the app to the website's privacy page. Both stores need a public privacy link.
- Fill in Google Play's health apps form under nutrition and weight management. The store description must say that the
  app is not a medical device and does not diagnose, treat, cure or prevent any medical condition.
- Keep videos opening in YouTube. Do not add downloading.
