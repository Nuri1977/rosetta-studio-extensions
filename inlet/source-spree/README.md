# Inlet source: Spree Commerce

Reads the orders, products, variants, users and taxons of a [Spree Commerce](https://spreecommerce.org/) store into a warehouse, through Spree's Platform API (`/api/v2/platform`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Spree Commerce's API documentation, in the shape it documents. This source has **not been run against a real Spree Commerce account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-spree-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Spree Commerce**, and fill in the form.

## Signing in

**Store address**: the address of the store, such as `https://shop.example.com`.

**Client ID** and **Client secret**: an OAuth application of the store with the `admin` scope (in the Spree admin under **Integrations** or **Settings → API keys / OAuth applications**, depending on the version). The source gets an app token from `/spree_oauth/token` with them (client credentials) and renews it when it runs out.

**Test source** lists one taxonomy. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Store address | required | The address of your Spree store, such as https://shop.example.com. |
| Client ID | required | The Client ID of an OAuth application with the admin scope: Admin → Integrations (or Settings) → OAuth applications / API keys. |
| Client secret | required | Kept in Studio's keystore. The Client secret of that application. |
| Start date | none | Read orders, products, variants and users changed from this date on in the first sync, such as 2026-01-01. Leave empty for all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `orders` | `id` | `updated_at` | Orders, with their totals and payment and shipment state |
| `products` | `id` | `updated_at` | Products |
| `variants` | `id` | `updated_at` | Variants (the master variant too), with SKU and price |
| `users` | `id` | `updated_at` | Customer and admin users |
| `taxons` | `id` |  | Taxons (categories), with their depth and permalink |

Amounts are decimal text, as Spree gives them. Changed records are found with the `filter[updated_at_gteq]` filter, oldest first, 100 a page; relationships (an order's user, a variant's product) are kept as JSON.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
