# Inlet source: Fourthwall

Reads the orders, products and product variants of a [Fourthwall](https://fourthwall.com/) creator shop into a warehouse, through its Open API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Fourthwall's API documentation, in the shape it documents. This source has **not been run against a real Fourthwall account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-fourthwall-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Fourthwall**, and fill in the form.

## Signing in

**API user**: in Fourthwall, **Settings → For developers → Open API**, create an API user and copy its username and password. They are sent with basic sign-in.

**Test source** reads one product. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API username | required | The Open API username: in Fourthwall, Settings → For developers → Open API → Create API user. |
| API password | required | Kept in Studio's keystore. The password of the same API user. |
| Start date | none | Read orders updated after this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `orders` | `id` | `updated_at` | One row per order, with its status, the buyer's email and username, every amount (subtotal, shipping, tax, donation, discount, total) with its currency, and the shipping address |
| `products` | `id` |  | One row per product (offer), with its type, state (available or sold out) and access |
| `product_variants` | `id` |  | One row per variant of a product, with its SKU, price, cost and stock |

Orders are read from the last update read (updatedAt after it; the start date or all of them on the first sync); pick incremental with dedupe on the id. Products and their variants are read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
