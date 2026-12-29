# Inlet source: LBank

Reads [LBank](https://www.lbank.com/docs/)'s public API v2 into a warehouse: its trading pairs and their accuracy, 24 hour tickers, and the trades and daily candles of the pairs you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from LBank's API documentation, in the shape it documents. This source has **not been run against a real LBank account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-lbank-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → LBank**, and fill in the form.

## Signing in

Nothing: the public market API needs no key.

**Test source** asks for the list of pairs.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs | `btc_usdt,eth_usdt` | Pairs, separated by commas, such as btc_usdt or eth_usdt, to read trades and candles of. Empty leaves those streams out. |
| Start date | none | The first day of trades and daily candles to read. Empty starts 1 day ago for trades and 30 days ago for candles. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `pairs` | `symbol` |  | One row per pair: price and quantity decimal places and the smallest order |
| `tickers` | `symbol`, `timestamp` |  | One row per pair each time it is read: last price, high, low, 24 hour volume, turnover and change |
| `trades` | `symbol`, `id` | `time` | One row per trade of the chosen pairs: price, quantity, quote quantity, maker side and time |
| `candles` | `symbol`, `time` | `time` | One row per pair and day: open, high, low, close and volume |

trades asks for up to 600 trades from the saved time; candles asks for up to 200 days from the saved day. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
