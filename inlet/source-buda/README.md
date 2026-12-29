# Inlet source: Buda.com

Reads [Buda.com](https://api.buda.com)'s public API v2 into a warehouse: its markets and tickers, and the public trades of the markets you choose (Chile, Colombia and Peru).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Buda.com's API documentation, in the shape it documents. This source has **not been run against a real Buda.com account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-buda-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Buda.com**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the list of markets.

## Settings

| Field | Default | Notes |
|---|---|---|
| Markets | `BTC-CLP,ETH-CLP` | Market ids, separated by commas, such as BTC-CLP or BTC-COP, to read the trades of. Empty leaves trades out. |
| Start date | none | The first day of trades to read. Empty starts 1 day ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `markets` | `id` |  | One row per market: base and quote, minimum order amount, fees and whether it is switched off |
| `tickers` | `market_id` |  | One row per market: last price and the change over 24 hours and 7 days |
| `trades` | `market_id`, `id` | `traded_at` | One row per public trade of the chosen markets: amount, price, taker side and time |

trades pages back from the newest trade 100 at a time and stops at the saved trade time (or the start date). Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
