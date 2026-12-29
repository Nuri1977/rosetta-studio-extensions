# Inlet source: EXMO

Reads [EXMO](https://documenter.getpostman.com/view/10287440/SzYXWKPi)'s public API v1.1 into a warehouse: its currencies, pair settings and tickers, and the recent trades and daily candles of the pairs you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from EXMO's API documentation, in the shape it documents. This source has **not been run against a real EXMO account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-exmo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → EXMO**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the list of currencies.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs | `BTC_USD,ETH_USD` | Pairs, separated by commas, such as BTC_USD or ETH_USD, to read trades and candles of. Empty leaves those streams out. |
| Start date | none | The first day of daily candles to read. Empty starts 30 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `currencies` | `name` |  | One row per currency: its code and name |
| `pair_settings` | `pair` |  | One row per pair: quantity, price and amount limits, price precision and fees |
| `tickers` | `pair`, `updated` |  | One row per pair each time it is read: buy and sell price, last trade, high, low, average and volumes |
| `trades` | `pair`, `trade_id` | `date` | One row per recent trade of the chosen pairs: type, price, quantity, amount and time |
| `candles` | `pair`, `time` | `time` | One row per pair and day: open, high, low, close and volume |

trades reads the latest trades EXMO lists for the pairs in one request and keeps those from the saved time on, so run it often to miss none. candles asks from the saved day to now. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
