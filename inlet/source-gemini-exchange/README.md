# Inlet source: Gemini Exchange

Reads public market data from the [Gemini](https://www.gemini.com/) crypto exchange into a warehouse: every symbol it trades, the details of the pairs you name (currencies, tick size, smallest order), their tickers and daily price candles (open, high, low, close, volume).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Gemini's API documentation, in the shape it documents. This source has **not been run against a real Gemini account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gemini-exchange-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Gemini Exchange**, and fill in the form.

## Signing in

Nothing: these are Gemini's public market data calls, which need no API key. Gemini limits how often they can be called, and the core waits and tries again when it is told to slow down.

**Test source** reads the ticker of the first symbol in the settings, so a misspelt symbol shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | required | Gemini symbols separated by commas, such as btcusd or ethusd. They pick the pair details, tickers and candles to read. |
| Start date | none | The first day of candles to keep. Empty keeps every candle Gemini returns. |
| API address | `https://api.gemini.com` | Where to read from: the live exchange or Gemini's sandbox. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | One row per symbol Gemini trades, in capitals and as Gemini lists it |
| `symbol_details` | `symbol` |  | One row per chosen symbol: base and quote currency, tick size, price step, smallest order and status |
| `tickers` | `symbol` |  | One row per chosen symbol: open, high, low and close of the last 24 hours, bid, ask and hourly prices |
| `candles_daily` | `symbol`, `time` | `time` | One row per chosen symbol and day: open, high, low, close and volume |

Gemini answers a fixed run of recent candles and takes no start time, so each sync reads them all and keeps those from the start date on, and on later syncs those from a day before the saved candle. Prices are in the quote currency.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
