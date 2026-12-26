# Inlet source: Snipcart

Reads the completed orders, customers and products of a [Snipcart](https://snipcart.com) store into a warehouse, through the Snipcart REST API (`https://app.snipcart.com/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Snipcart's API documentation, in the shape it documents. This source has **not been run against a real Snipcart account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-snipcart-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Snipcart**, and fill in the form.

## Signing in

**Secret API key**: in the Snipcart dashboard, **Account → API keys → Secret API keys → Create**. A test key reads the store's test mode data and a live key its live data, so make one connection for each if you want both. The key is sent as the user name of Basic sign-in with an empty password.

**Test source** counts the orders. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Secret API key | required | Kept in Studio's keystore. In the Snipcart dashboard, Account → API keys → Secret API keys → Create. A test key reads test mode data, a live key live data. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `orders` | `token` |  | Completed orders, 50 a page, with line items, discounts and taxes as JSON |
| `customers` | `id` |  | Customers with their order count and order total |
| `products` | `id` |  | Products, archived ones included, with stock and sales totals |

Snipcart's lists have no changed-since filter (its date filter is on when an order was placed, and an order's status keeps changing after that), so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
