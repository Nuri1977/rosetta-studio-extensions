# Inlet source: Spoonacular

Reads recipe data from the [Spoonacular food API](https://spoonacular.com/food-api) into a warehouse: the recipes that match a search (time, servings, price per serving, health score, diets, cuisines), each recipe's ingredient lines and its nutrients.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Spoonacular's API documentation, in the shape it documents. This source has **not been run against a real Spoonacular account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-spoonacular-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Spoonacular**, and fill in the form.

## Signing in

An **API key** from your Spoonacular profile, sent in the x-api-key header. The free plan gives 150 points a day.

**Test source** runs the search once.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your API key from the Profile page of your account on spoonacular.com/food-api. |
| Search | `pasta` | Words the recipes must match. Empty matches every recipe (then the cuisine, diet or dish type narrows it). |
| Cuisines | none | Only these cuisines, separated by commas, such as italian,mexican. |
| Diet | none | Only recipes for this diet, such as vegetarian, vegan or gluten free. |
| Dish type | none | Only this kind of dish, such as main course, dessert or breakfast. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `recipes` | `id` |  | One row per recipe that matches, most popular first |
| `recipe_ingredients` | `recipe_id`, `ingredient_id`, `original` |  | One row per recipe and ingredient line, with amount and unit |
| `recipe_nutrients` | `recipe_id`, `name` |  | One row per recipe and nutrient, with amount, unit and share of daily needs |

Every stream is a full refresh of the search, at most 1,000 recipes (Spoonacular pages no deeper). Each stream sends its own search, and each search with recipe details, ingredients and nutrients costs several points per page, so a sync of three streams can use up a free plan's daily points: narrow the search, or switch off the streams you do not need.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
