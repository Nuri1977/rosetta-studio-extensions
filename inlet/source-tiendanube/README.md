# Inlet source: Tiendanube (Nuvemshop)

Reads the products, orders, customers, categories and coupons of a [Tiendanube](https://www.tiendanube.com/) store (Nuvemshop in Brazil) into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Tiendanube's API documentation, in the shape it documents. This source has **not been run against a real Tiendanube account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tiendanube-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Tiendanube (Nuvemshop)**, and fill in the form.

## Signing in

**Store ID and access token**: install an app in the store (one of your own from the Tiendanube partner portal, with read access to products, orders, customers and coupons). The install gives an access token and the store's number (`user_id`). The token is sent as `Authentication: bearer <token>`, with a `User-Agent` naming this connector.

**Test source** reads the store's details. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Store ID | required | The number of the store (user_id), given with the access token when the app is installed. |
| Access token | required | Kept in Studio's keystore. The access token of an app installed in the store, with read access to products, orders, customers and coupons. Sent in the Authentication header. |
| Start date | none | Read products, orders and customers changed on or after this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `id` | `updated_at` | Products with variants and images; `name`, `description` and `handle` hold every language |
| `orders` | `id` | `updated_at` | Orders of any status, with totals, line items and the shipping address |
| `customers` | `id` | `updated_at` | Customers with total spent and last order |
| `categories` | `id` |  | Categories and their parents |
| `coupons` | `id` |  | Coupons and how often they were used |

Products, orders and customers are read by `updated_at_min`, and an hour before the newest change already read is read again. Categories and coupons are read whole each sync. Store names in `name` columns are JSON with one key per language (`es`, `pt`, `en`).

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
