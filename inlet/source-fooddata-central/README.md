# Inlet source: FoodData Central

Reads food composition data from [FoodData Central](https://fdc.nal.usda.gov/) (US Department of Agriculture) into a warehouse: the foods of the data types you choose, every nutrient amount of each food, and the foods that match a search, with brand, ingredients and serving size.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from FoodData Central's API documentation, in the shape it documents. This source has **not been run against a real FoodData Central account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-fooddata-central-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → FoodData Central**, and fill in the form.

## Signing in

An **api.data.gov key** (sign up at fdc.nal.usda.gov), sent as the api_key query parameter. The key allows about 1,000 calls an hour.

**Test source** reads the first food of the chosen data types, so a misspelt data type shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your api.data.gov key, which FoodData Central takes (sign up at fdc.nal.usda.gov). |
| Data types | `Foundation,SR Legacy` | FoodData Central data types separated by commas: Foundation, SR Legacy, Survey (FNDDS) or Branded. Branded holds several hundred thousand foods. |
| Food search | none | Words to search foods for, such as cheddar cheese. Empty leaves out the search_foods stream. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `foods` | `fdc_id` |  | One row per food of the chosen data types |
| `food_nutrients` | `fdc_id`, `nutrient_number` |  | One row per food and nutrient, with the amount per 100 g and its unit |
| `search_foods` | `fdc_id` |  | One row per food that matches the search (left out when the search is empty) |

Foods and nutrients come from the same food list, read 200 foods a call. The Branded data type holds several hundred thousand foods, so it takes many calls; leave it out unless you need it.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
