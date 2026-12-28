# Inlet source: MEXC

Reads public spot market data from the [MEXC](https://www.mexc.com/) crypto exchange into a warehouse: the trading rules of the pairs you name, their 24-hour tickers, and daily price candles (open, high, low, close, volume).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from MEXC's API documentation, in the shape it documents. This source has **not been run against a real MEXC account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mexc-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → MEXC**, and fill in the form.

## Signing in

Nothing: these are MEXC's public market data calls, which need no API key. MEXC limits how often they can be called, and the core waits and tries again when it is told to slow down.

**Test source** reads the price of the first symbol in the settings, so a misspelt symbol shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | required | MEXC spot symbols separated by commas, such as BTCUSDT or MXUSDT. They pick the pairs, tickers and candles to read. |
| Start date | none | The first day of candles to read. Empty starts on Jan 1 2024. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | One row per symbol, with its assets, precision, order types, commissions and filters |
| `ticker_24h` | `symbol` |  | One row per symbol: last, bid and ask price, 24-hour change, open, high, low and volume |
| `klines_daily` | `symbol`, `open_time` | `open_time` | One row per symbol and day: open, high, low, close, base and quote volume |

Candles are read 1000 days at a time from the start date (a day before the saved candle on later syncs). MEXC gives a pair's status as a code (1 for online). Prices are in the quote asset.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
