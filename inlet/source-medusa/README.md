# Inlet source: Medusa

Reads the products, orders, customers, regions and product categories of a [Medusa](https://medusajs.com) store into a warehouse, through the Medusa v2 Admin API (`<your Medusa backend>/admin`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Medusa's API documentation, in the shape it documents. This source has **not been run against a real Medusa account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-medusa-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Medusa**, and fill in the form.

## Signing in

1. **Medusa backend address**: the address of your Medusa server, not the storefront, such as `https://api.shop.example.com`.
2. **Secret API key**: in the Medusa admin, **Settings → Secret API Keys → Create**. It starts with `sk_` and is sent with basic auth, the key as the user name.

**Test source** counts the regions. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Medusa backend address | required | The address of your Medusa server (not the storefront), such as https://api.shop.example.com. |
| Secret API key | required | Kept in Studio's keystore. In the Medusa admin, Settings → Secret API Keys → Create; it starts with sk_. |
| Start date | none | The first sync reads records changed on or after this day. Leave empty to read them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `id` | `updated_at` | Read on `updated_at`; `variant_count` counts the variants in the answer |
| `orders` | `id` | `updated_at` | Read on `updated_at`, with the totals the list gives |
| `customers` | `id` | `updated_at` | Read on `updated_at` |
| `regions` | `id` |  | `countries` lists their two-letter codes |
| `product_categories` | `id` |  |  |

Products, orders and customers changed since the newest `updated_at` read are read again; a deleted one stays in the warehouse. Regions and product categories are read whole each time. This source is for Medusa 2; Medusa 1 answers some lists differently and is not tested.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
