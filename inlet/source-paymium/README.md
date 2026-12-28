# Inlet source: Paymium

Reads [Paymium](https://github.com/Paymium/api-documentation)'s public API v1 into a warehouse: the Bitcoin ticker, the order book and the public trades of its euro market.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Paymium's API documentation, in the shape it documents. This source has **not been run against a real Paymium account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-paymium-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Paymium**, and fill in the form.

## Signing in

Nothing: the public data API needs no key.

**Test source** asks for the ticker.

## Settings

| Field | Default | Notes |
|---|---|---|
| Currency | `eur` | The currency the Bitcoin market is priced in, such as eur. |
| Start date | none | The first day of trades to read. Empty starts 1 day ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `ticker` | `at` |  | One row each time it is read: last price, bid, ask, midpoint, VWAP, open, high, low and 24 hour volume |
| `order_book` | `side`, `price` |  | One row per price level: side, price, amount and when it last changed (a level that has gone stays until a full refresh) |
| `trades` | `uuid` | `created_at` | One row per public trade: side, price, Bitcoin and currency amounts and time |

trades asks with since set to the saved trade time. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
