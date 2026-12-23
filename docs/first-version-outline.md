# Meal planner: first version outline

Dec 22, 2026 · Michael

The first version is a free website, built to work well on phones, that turns a meal plan or a calorie target into recipes and a shopping list. It can show an estimated cost from day one. A true “cheapest store near you” needs price data that is not freely available.

## What the first version does

1. **Start from meals or calories.** People pick meals for the week, or enter a daily calorie target and get a suggested week that fits it.
2. **Show the recipes.** Each has ingredients, steps, servings and calories per serving, free to view.
3. **Build the shopping list.** Ingredients are combined across meals, scaled to the number of people, and can be ticked off in the store.
4. **Show what it will cost.** The list has an estimated total, plus a link to see current prices at a store the shopper chooses.

People enter their own calorie target; the site does not recommend one.

**Left out for now:** the phone app, automatic cheapest-store ranking, nutrition tracking beyond calories, and social features.

**Assumptions:** launch is in the United States, and “free” means free for the people using it.

## Local grocery prices

No free, official source found covers prices across competing local stores. Start with estimates and a store link, then add real comparison once there is a budget or a retailer agreement.

| Source | What it gives | Cost | Main limit |
| --- | --- | --- | --- |
| [US government average prices](https://www.bls.gov/cpi/factsheets/average-prices.htm) | Monthly averages for about 70 foods, some by region | Free | Not store prices, and many ingredients are missing |
| [Instacart shopping list link](https://docs.instacart.com/developer_platform_api/guide/concepts/shopping_list) | Shopper picks a store and sees what it has | No fee listed in the terms | [Terms](https://docs.instacart.com/developer_platform_api/guide/terms_and_policies/developer_terms) bar showing priced items from several retailers on one screen |
| [Kroger’s developer service](https://www.foodspark.io/grocery-api-guide/) | Real prices for each Kroger-owned store | Free, about 10,000 product lookups a day | Rules reportedly ban comparing prices across retailers ([1](https://github.com/DanteArcese/unitpricer/pull/60), [2](https://github.com/luiscarlosht/IntelligenceOS-Arbitrage/pull/24)) |
| Prices entered by users | Real local prices, compared across stores | Free | Sparse until many people take part |
| [Pay-per-use price collector](https://apify.com/hypebridge/us-grocery-price-comparator) | Walmart, Target and Kroger-family prices by ZIP code | Roughly $0.19 an item, or about $4 for a 20-item list | Collected by scraping, so it could break or breach store terms |
| [Commercial price feed](https://www.actowizsolutions.com/50-chain-us-grocery-pricing-api-startup.php) | Weekly prices at 20 to 50 chains | $84,000 to $156,000 a year, one vendor’s figures | Cost, and it is also collected by crawling |

**Decision:** launch with the government averages and the Instacart link, and let people record prices they see. Ask Kroger and other chains for written permission before using their prices in a comparison.

Kroger’s own rules page could not be opened, so that row relies on two developers’ summaries. Read the rules directly before building on it.

## Recipes and calories

Start with about 50 original recipes and calculate their calories from free government data. This has no licence fee and lets people save plans without restrictions.

| Source | Cost | Fit |
| --- | --- | --- |
| Original recipes | Time to write and test them | Best for launch: full control and no reuse limits |
| [USDA FoodData Central](https://fdc.nal.usda.gov/api-guide) | Free, public domain, 1,000 requests an hour | Calories for each ingredient |
| [TheMealDB](https://themealdb.com/documentation) | £10 once for a public app | Extra recipes, but its guide does not mention nutrition data |
| [Spoonacular](https://spoonacular.com/food-api/pricing) | Free for 50 points a day, then $29 to $149 a month | Recipe data can only be stored for one hour, which is awkward for saved plans |

## Safety and legal guardrails

These are proposed rules for the first version, not legal advice.

- **Calories:** no suggested day below 1,200, a note to talk to a doctor or dietitian below 1,500, and a statement that plans are for adults 18 and over. No weight-loss promises.
- **Allergens:** each recipe lists the major US allergens it contains and tells people to check labels. Nothing is called “allergy safe”.
- **Prices:** totals are called estimates, with their source and date. Prices people add show the store and date. Nothing is called “cheapest”.
- **Instacart:** its [terms](https://docs.instacart.com/developer_platform_api/guide/terms_and_policies/developer_terms) (section 3.5) could also affect a screen comparing user-added prices across stores. Get its written answer before launching both.
- **Privacy:** plans, calorie targets and prices stay in the person’s browser, with no account and no ad trackers.
- **Recipes:** original wording, our own or licensed pictures, and credit to USDA FoodData Central.

## Decisions to confirm

- [ ] Decided: launch with an estimated cost and a store link, and add store comparison later.
- [ ] Is the United States the right launch country? The price sources above are US-focused.
- [ ] Are about 50 original recipes enough to start?

The next step is a clickable prototype of the planner, recipes and shopping list, using sample prices.
