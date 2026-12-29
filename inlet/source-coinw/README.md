# Inlet source: CoinW

Reads the public spot API of [CoinW](https://www.coinw.com/api-doc/en) into a warehouse: its spot symbols with their order limits, its currencies, the 24 hour tickers, and the recent trades of the symbols you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CoinW's API documentation, in the shape it documents. This source has **not been run against a real CoinW account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coinw-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CoinW**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the list of symbols.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | `BTC_USDT,ETH_USDT` | Spot symbols, separated by commas, such as BTC_USDT, to read recent trades of. Empty leaves trades out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | One row per spot symbol: base and quote currency, precisions, order size, value and price limits, and state |
| `currencies` | `currency` |  | One row per currency: whether deposits and withdrawals are on, quantity limits and withdrawal fee |
| `tickers` | `symbol` |  | One row per symbol: last price, best ask and bid, 24 hour change, high, low and volume |
| `trades` | `symbol`, `id` | `traded_at` | One row per recent public trade of the chosen symbols: id, taker side, price, amount, total and time |

trades reads the recent trades that CoinW gives for each symbol and keeps the ones newer than the last sync, so a gap longer than that is not filled. CoinW gives trade times in Beijing time (UTC+8) without a zone; they are written in UTC. Futures and account data (balances, orders) are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
