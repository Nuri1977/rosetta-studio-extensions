# Inlet source: Binance

Reads public spot market data from [Binance](https://www.binance.com/) into a warehouse: the trading rules of the pairs you name, their 24-hour tickers, and daily price candles (open, high, low, close, volume, trade count).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Binance's API documentation, in the shape it documents. This source has **not been run against a real Binance account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-binance-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Binance**, and fill in the form.

## Signing in

Nothing: these are Binance's public market data calls, which need no API key. Binance limits how often they can be called by weight, and the core waits and tries again when it is told to slow down (HTTP 429, or 418 after repeated warnings).

**Test source** reads the prices of the symbols in the settings, so a misspelt symbol shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | required | Binance spot symbols separated by commas, such as BTCUSDT or ETHEUR. They pick the pairs, tickers and candles to read. |
| Start date | none | The first day of candles to read. Empty starts on Jan 1 2024. |
| API address | `https://data-api.binance.vision` | Where to read from. data-api.binance.vision serves the same public market data and is the address Binance gives for market data only; api.binance.com is the main address, which refuses some countries. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | One row per symbol, with its assets, precision, order types and filters |
| `ticker_24h` | `symbol` |  | One row per symbol: last, bid and ask price, 24-hour change, high, low and volume |
| `klines_daily` | `symbol`, `open_time` | `open_time` | One row per symbol and day: open, high, low, close, volume, quote volume and trade count |

Candles are read from a day before the saved candle, because the last candle of a symbol is still forming. Binance gives up to 1,000 candles a call, and the source asks again after the last one until it has them all. A symbol added to the settings later starts from the saved day, so run a full refresh after adding one.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
