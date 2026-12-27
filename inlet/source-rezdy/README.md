# Inlet source: Rezdy

Reads the products (tours and activities), bookings and categories of a [Rezdy](https://www.rezdy.com/) supplier account into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Rezdy's API documentation, in the shape it documents. This source has **not been run against a real Rezdy account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-rezdy-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Rezdy**, and fill in the form.

## Signing in

**API key**: in Rezdy, **Integrations → Rezdy API**, then request a key; Rezdy approves it. It is sent as the `apiKey` query parameter. Pick **staging** for a key made on Rezdy's staging site.

**Test source** reads one product. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Rezdy API key: Integrations → Rezdy API → Request key (Rezdy approves it). |
| Environment | `production` | production (api.rezdy.com) or staging (api.rezdy-staging.com). |
| Start date | none | Read bookings changed on or after this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `product_code` |  | Products (tours and activities), with price options and location |
| `bookings` | `order_number` | `date_updated` | Bookings (orders), with the customer, items, payments and amounts |
| `categories` | `id` |  | Product categories |

Bookings are asked for with `updatedSince`; pick incremental with append and dedupe so a changed booking replaces its old row.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
