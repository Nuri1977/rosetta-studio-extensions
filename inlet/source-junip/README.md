# Inlet source: Junip

Reads the products, the product reviews and the store reviews of a [Junip](https://junip.co/) store, a review app for Shopify, into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Junip's API documentation, in the shape it documents. This source has **not been run against a real Junip account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-junip-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Junip**, and fill in the form.

## Signing in

**Store key**: in Junip, open **Settings**, then **Integrations**, find the API section and copy the store key. It is sent in the `Junip-Store-Key` header.

**Test source** asks for one product. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Store key | required | Kept in Studio's keystore. The store key from Junip (Settings, Integrations, API). Sent in the Junip-Store-Key header. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `id` |  | Products, with their rating average and count |
| `product_reviews` | `id` |  | Reviews of products: rating, title, text, votes and photos |
| `store_reviews` | `id` |  | Reviews of the store itself |

Everything is read whole each sync, so new votes and edits are picked up. The store key may show published reviews only.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
