# Inlet source: Sellix

Reads the orders, products, customers and coupons of a [Sellix](https://sellix.io/) store into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Sellix's API documentation, in the shape it documents. This source has **not been run against a real Sellix account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sellix-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Sellix**, and fill in the form.

## Signing in

**API key**: in Sellix, open **Settings**, then **Security**, and copy the API key. It is sent as a bearer token. For an account with more than one store, fill in **Store name** to send it in the `X-Sellix-Merchant` header.

**Test source** reads one product. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from Sellix (Settings, Security, API key). Sent as a bearer token. |
| Store name | none | For an account with more than one store: the name of the store to read, sent in the X-Sellix-Merchant header. Empty for the main store. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `orders` | `uniqid` |  | Orders (invoices) with status, total, gateway and buyer, oldest first |
| `products` | `uniqid` |  | Products with price and stock (`-1` is unlimited) |
| `customers` | `id` |  | Customers and their addresses |
| `coupons` | `uniqid` |  | Coupons and how often they were used |

Every stream is read whole each sync, so refunds and other status changes are picked up. Times come as Unix seconds and are written as times.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
