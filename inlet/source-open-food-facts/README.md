# Inlet source: Open Food Facts

Reads food products from [Open Food Facts](https://world.openfoodfacts.org/), the open database of food products from around the world, into a warehouse: the products of a country, category or brand with their Nutri-Score, NOVA group, Eco-Score and nutrition facts per 100 g, and each product's ingredients and categories, through the [Open Food Facts API](https://openfoodfacts.github.io/openfoodfacts-server/api/) v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Open Food Facts's API documentation, in the shape it documents. This source has **not been run against a real Open Food Facts account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-open-food-facts-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Open Food Facts**, and fill in the form.

## Signing in

Reading Open Food Facts needs no account or key. Fill in at least one of **Country**, **Category** and **Brand**, in English as the site writes them; several narrow the read together. **Site** reads one of the sister databases instead, such as Open Beauty Facts.

**Test source** counts the products that match.

## Settings

| Field | Default | Notes |
|---|---|---|
| Country | none | Read products sold in this country, in English, like north-macedonia or france. |
| Category | none | Read products of this category, in English, like breakfast-cereals. |
| Brand | none | Read products of this brand, like the brand tag on the product page. |
| Site | none | Another Open Food Facts site, like https://world.openbeautyfacts.org. Empty uses world.openfoodfacts.org. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `code` |  | One row per product: name, brand, quantity, scores, the main nutrition facts per 100 g, all nutriments, labels and allergens |
| `product_ingredients` | `product_code`, `ingredient_id` |  | Each ingredient of each product, with its estimated share and whether it is vegan or vegetarian |
| `product_categories` | `product_code`, `category` |  | Each category of each product, as an Open Food Facts tag such as en:spreads |

Every stream is read whole on each sync, 100 products a request. Open Food Facts asks apps to keep searches to about 10 a minute; the source sends its own user agent, as the project asks.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
