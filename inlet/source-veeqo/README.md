# Inlet source: Veeqo

Reads the orders, products, customers, warehouses, sales channels and suppliers of a [Veeqo](https://www.veeqo.com) inventory and shipping account into a warehouse, through its REST API (`api.veeqo.com`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Veeqo's API documentation, in the shape it documents. This source has **not been run against a real Veeqo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-veeqo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Veeqo**, and fill in the form.

## Signing in

**API key**: in Veeqo, **Settings → Users**, open your user and press **Refresh API key**. Veeqo shows the key once.

**Start date** (optional): orders and products are read from this day on. Empty reads everything.

**Test source** reads the company. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Veeqo, Settings → Users → your user → Refresh API key (shown once). |
| Start date | none | Read orders and products changed on or after this day (YYYY-MM-DD). Empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `orders` | `id` | `updated_at` | Orders, with channel, totals and line items |
| `products` | `id` | `updated_at` | Products, with their sellables (variants) |
| `customers` | `id` |  | Customers |
| `warehouses` | `id` |  | Warehouses |
| `channels` | `id` |  | Sales channels (stores) |
| `suppliers` | `id` |  | Suppliers |

Lists are bare arrays paged with page and page_size (100). Orders and products ask only for what changed since the last sync (`updated_at_min`); the other streams are a full refresh.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
