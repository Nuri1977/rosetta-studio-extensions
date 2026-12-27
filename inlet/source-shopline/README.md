# Inlet source: SHOPLINE

Reads the orders, customers and products of a [SHOPLINE](https://shopline.com/) store into a warehouse, through its REST Admin API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SHOPLINE's API documentation, in the shape it documents. This source has **not been run against a real SHOPLINE account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-shopline-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SHOPLINE**, and fill in the form.

## Signing in

**Store handle and access token**: in the store's admin, make a private app (**Apps**, then **Develop apps**) with the `read_orders`, `read_customers` and `read_products` scopes, and copy its access token. It is sent as a bearer token to `https://<handle>.myshopline.com/admin/openapi/<version>`.

**Test source** reads one product. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Store handle | required | The first part of the store address: acme for acme.myshopline.com. |
| Access token | required | Kept in Studio's keystore. The access token of a private app in the store (Apps, Develop apps), with read_orders, read_customers and read_products. Sent as a bearer token. |
| API version | `v20260901` | The Admin API version in the address. SHOPLINE keeps eight versions running; change this when the one set here is retired. |
| Start date | none | Read orders and customers changed on or after this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `orders` | `id` | `updated_at` | Orders of any status, including fulfilled ones, with totals, line items and the buyer |
| `customers` | `id` | `updated_at` | Customers with order count and total spent (`state` 3 is registered) |
| `products` | `id` |  | Products with variants and images |

Orders and customers are read by `updated_at_min`, and an hour before the newest change already read is read again. Products are read whole each sync. **API version** sets the version in the address; SHOPLINE keeps eight versions running at a time, so it needs a newer value once `v20260901` is retired.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
