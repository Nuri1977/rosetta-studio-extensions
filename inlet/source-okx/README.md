# Inlet source: OKX

Reads public spot market data from [OKX](https://www.okx.com/) into a warehouse: every spot instrument with its trading rules, every spot ticker, and daily price candles (open, high, low, close, volume) of the instruments you name, on days that start at midnight UTC.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OKX's API documentation, in the shape it documents. This source has **not been run against a real OKX account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-okx-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OKX**, and fill in the form.

## Signing in

Nothing: these are OKX's public market data calls, which need no API key. OKX limits how often they can be called, and the core waits and tries again when it is told to slow down.

**Test source** reads the ticker of the first instrument in the settings, so a misspelt instrument shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Instruments | required | OKX spot instrument IDs separated by commas, such as BTC-USDT or ETH-USDC (the inst_id column of the instruments stream). They pick the daily candles to read. |
| Start date | none | The first day of candles to read. Empty starts on Jan 1 2024. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `instruments` | `inst_id` |  | One row per spot instrument, with its currencies, tick and lot size and state |
| `tickers` | `inst_id` |  | One row per spot instrument: last trade, best ask and bid, 24-hour open, high, low and volume |
| `candles_daily` | `inst_id`, `ts` | `ts` | One row per instrument named in the settings and day (midnight UTC): open, high, low, close and volumes; confirmed is false for today's candle, which is still forming |

OKX answers a refused call with an error code in the body (often with HTTP 200); the source stops the read with that message. Candles are read from a day before the saved candle, so today's candle is read again once it is complete. An instrument added to the settings later starts from the saved day, so run a full refresh after adding one.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
