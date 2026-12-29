# Inlet source: NDAX

Reads public market data from [NDAX](https://apidoc.ndax.io/) (National Digital Asset Exchange, Canada) into a warehouse: the products (currencies), the instruments with their increments and limits, the tickers of every market, and the recent trades of the markets you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NDAX's API documentation, in the shape it documents. This source has **not been run against a real NDAX account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ndax-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NDAX**, and fill in the form.

## Signing in

Nothing: these are public endpoints and need no key.

**Test source** asks for the products.

## Settings

| Field | Default | Notes |
|---|---|---|
| Markets | `BTC_CAD,ETH_CAD` | Markets, separated by commas, such as BTC_CAD, to read recent trades of. Empty leaves that stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `product_id` |  | One row per product: id, code, full name, type, decimals, tick size and whether it is disabled |
| `instruments` | `instrument_id` |  | One row per instrument: id, symbol, its two products, type, session status, increments and minimums |
| `tickers` | `market` |  | One row per market: product ids, last price, volumes and whether it is frozen |
| `trades` | `market`, `trade_id` | `timestamp` | One row per recent trade of a chosen market: id, price, volumes, time and side |

products and instruments come from api.ndax.io (OMS 1); tickers and trades from core.ndax.io. The API gives only the recent trades of a market, so trades keeps the ones from the saved time on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
