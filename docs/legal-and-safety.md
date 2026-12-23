# Legal and safety findings

Research from December 22, 2026, for a launch in the United States. This is not legal advice. Have a lawyer review the
privacy page, the terms and the health wording before the public launch.

Nothing we found makes the meal planner illegal to build in the US. It can be made reasonably safe with the protections
below. Adding accounts or launching outside the US would each need another check.

## Keep it legal

- **Prices:** Call totals estimates, with their source and date. Never say "cheapest" without proof. Do not scrape store
  sites. [Kroger's terms](https://www.kroger.com/i/terms/website-and-app), for example, ban it. We did not read Kroger's
  separate developer terms.
- **Instacart:** [Its developer terms](https://docs.instacart.com/developer_platform_api/guide/terms_and_policies/developer_terms),
  section 3.5, ban showing priced items from several stores on one screen. That could also catch prices people add
  themselves. Keep the two apart, and get Instacart's answer in writing before using its link.
- **Recipes:** Write our own steps and use our own or licensed pictures.
  [Ingredient lists are not protected by copyright](https://www.copyright.gov/circs/circ33.pdf), but photos and creative
  descriptions can be. Credit USDA FoodData Central.
- **Health claims:** Helping people eat well or manage weight fits the
  [FDA's low-risk wellness policy](https://www.fda.gov/media/90652/download). Claiming to treat obesity or an eating
  disorder does not.
- **Privacy:** Calorie goals and allergies may count as health data under
  [Washington's law](https://atg.wa.gov/protecting-washingtonians-personal-health-data-and-privacy), which has no
  small-business exemption. Keep them on the person's device, with no accounts or ad trackers.

## Keep people safe

- **Calories:** Suggest no day under 1,200 calories, and advise seeing a doctor or dietitian below 1,500. We chose those
  cutoffs using [MedlinePlus's low-calorie diet ranges](https://medlineplus.gov/ency/patientinstructions/000885.htm).
  Calorie plans are for adults only, and not for pregnancy or anyone with an eating disorder. No streaks, scolding or
  weight-loss promises.
- **Allergies:** Mark the [nine major allergens](https://www.fda.gov/food/food-labeling-nutrition/food-allergies) on
  every recipe and tell people to check labels. Never call a recipe "allergy safe".

## Food log and barcode scanner

Checked December 23, 2026.

- **Food data:** USDA's [branded food list](https://fdc.nal.usda.gov/download-datasets) is public domain (CC0) and free.
  [USDA asks for credit](https://fdc.nal.usda.gov/api-guide). We host our own copy, because its live service needs a
  private key that a phone app cannot keep secret. [Open Food Facts](https://openfoodfacts.github.io/openfoodfacts-server/api)
  covers more products, but its license has share-alike terms and it gives no assurance that its data is accurate, so we
  left it out.
- **Accuracy:** Food companies report the labels to USDA, and some are missing or out of date. By
  [US law](https://www.law.cornell.edu/cfr/text/21/101.9), a food can have up to 20 percent more calories than its label
  says. Always show the source and tell people to check the package.
- **Privacy:** What someone eats may count as health data too, so the log stays on the phone and keeps one month. A
  lookup asks for a file of thousands of foods, so it does not show which one was scanned. No photo is taken or saved.
- **Eating too little:** No streaks, praise for low days, "calories left" or warnings for going over. A past day that is
  logged under 1,200 calories shows a calm note to talk to a doctor or dietitian if it happens often. Every day says that
  the target is a guide, and to take a break if counting causes worry.

## App store rules

- **Accounts:** Apple's [developer program](https://developer.apple.com/support/enrollment/) costs $99 a year, and an
  individual's legal name shows as the seller. Google Play
  [registration](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en) is a one-time $25.
- **Testers:** New personal Google Play accounts must run a
  [test with at least 12 people for 14 days in a row](https://support.google.com/googleplay/android-developer/answer/14151465)
  before the app can go public.
- **More than a website:** [Apple's guideline 4.2](https://developer.apple.com/support/downloads/terms/app-review-guidelines/App-Review-Guidelines-English-UK.pdf)
  rejects repackaged websites. Our app has its own screens, step-by-step cooking and a weekly reminder, but Apple decides.
- **Privacy policy:** Apple needs a link in the store listing and inside the app. Google needs a public web page.
- **Health form:** Every Google Play app must complete the
  [health apps form](https://support.google.com/googleplay/android-developer/answer/14738291). Meal planning falls under
  nutrition and weight management. The store description
  [must say](https://support.google.com/googleplay/android-developer/answer/16679511?hl=en) that the app is not a medical
  device and does not diagnose, treat, cure or prevent any medical condition.
- **Videos:** Apple's guideline 5.2.3 bans downloading from YouTube without permission. The app only opens videos in
  YouTube.
- **Android version:** New Google Play apps must
  [target Android 16](https://support.google.com/googleplay/android-developer/answer/11926878?hl=en). Ours does.
