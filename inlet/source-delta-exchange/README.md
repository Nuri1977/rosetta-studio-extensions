# Inlet source: Delta Exchange

Reads [Delta Exchange](https://docs.delta.exchange)'s public REST API v2 into a warehouse: its futures and options products, assets and tickers, and the recent trades and daily candles of the symbols you choose. It reads the global exchange or Delta Exchange India.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Delta Exchange's API documentation, in the shape it documents. This source has **not been run against a real Delta Exchange account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-delta-exchange-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Delta Exchange**, and fill in the form.

## Signing in

Nothing: the public API needs no key. Pick **india** under **Exchange** for Delta Exchange India.

**Test source** asks for the list of assets.

## Settings

| Field | Default | Notes |
|---|---|---|
| Exchange | `global` | global reads api.delta.exchange; india reads api.india.delta.exchange. |
| Symbols | `BTCUSD,ETHUSD` | Symbols, separated by commas, such as BTCUSD or C-BTC-95000-271226, to read recent trades and daily candles of. Empty leaves those out. |
| Start date | none | The first day (YYYY-MM-DD) to read daily candles from. Empty reads the last 365 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `id` |  | One row per product (perpetual, future or option): symbol, type, state, assets, tick size, contract value, strike, margins, launch and settlement time |
| `assets` | `id` |  | One row per asset: symbol, name, precision and whether deposits and withdrawals are on |
| `tickers` | `symbol` |  | One row per product: 24 hour open, high, low and close, mark and spot price, volume, turnover, open interest and funding rate |
| `trades` | `symbol`, `traded_at`, `price`, `size`, `side` | `traded_at` | One row per recent public trade of the chosen symbols: price, size, taker side and time |
| `candles_daily` | `symbol`, `time` | `time` | One row per symbol per day: open, high, low, close and volume |

trades reads the recent trades that Delta Exchange gives for each symbol and keeps the ones newer than the last sync, so a gap longer than that is not filled. Delta Exchange gives trades no id, so a trade is known by its symbol, time, price, size and side. candles_daily reads again the last day, which is still open. Account data (balances, orders, fills) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
