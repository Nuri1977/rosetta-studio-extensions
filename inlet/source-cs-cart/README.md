# Inlet source: CS-Cart

Reads the products, orders, users and categories of a [CS-Cart](https://www.cs-cart.com/) or CS-Cart Multi-Vendor store into a warehouse, through the store's REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CS-Cart's API documentation, in the shape it documents. This source has **not been run against a real CS-Cart account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-cs-cart-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CS-Cart**, and fill in the form.

## Signing in

**Admin email and API key**: in the store's admin panel, open **Administration**, then **Administrators**, edit an administrator, and on the **API access** tab turn on API access and copy the key. The email and key are sent with basic auth to the store's `/api/2.0`.

**Test source** reads one product. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Store address | required | The address of the store, such as https://shop.example.com (the API is under /api). |
| Admin email | required | The email address of the administrator the API key belongs to. |
| API key | required | Kept in Studio's keystore. Administration, Administrators, edit the administrator, API access tab: turn on API access and copy the key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `product_id` |  | Products with price, stock and categories |
| `orders` | `order_id` |  | Orders with status letter, total and buyer |
| `users` | `user_id` |  | Administrators, customers and vendors (`user_type` A, C or V) |
| `categories` | `category_id` |  | Categories and their place in the tree |

Every stream is read whole each sync, so status and stock changes are picked up. CS-Cart gives statuses as letters (A active, D disabled, H hidden; order statuses such as C complete, O open, P processed) and times as Unix seconds, which are written as times.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
