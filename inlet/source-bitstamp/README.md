# Inlet source: Bitstamp

Reads public market data from [Bitstamp](https://www.bitstamp.net/) into a warehouse: every trading pair with its order rules, every currency with its deposit and withdrawal state, the ticker of every pair, and daily price candles (open, high, low, close, volume) of the pairs you name.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Bitstamp's API documentation, in the shape it documents. This source has **not been run against a real Bitstamp account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bitstamp-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bitstamp**, and fill in the form.

## Signing in

Nothing: these are Bitstamp's public market data calls, which need no API key. Bitstamp limits how often they can be called, and the core waits and tries again when it is told to slow down.

**Test source** reads one candle of the first pair in the settings, so a misspelt pair shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs for candles | `btcusd,ethusd` | Bitstamp market symbols separated by commas, such as btcusd or etheur (the url_symbol column of the trading_pairs stream). Empty reads no candles. |
| Start date | none | The first day of candles to read. Empty starts a year ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `trading_pairs` | `url_symbol` |  | One row per market, with its decimals, minimum order and trading state |
| `currencies` | `currency` |  | One row per currency, with deposit and withdrawal state and networks |
| `tickers` | `pair` |  | One row per market: last price, bid, ask, day figures and 24-hour change |
| `ohlc_daily` | `pair`, `time` | `time` | One row per pair named in the settings and day: open, high, low, close and volume |

Candles are read from a day before the saved candle, because the last one is still forming; one call gives up to 1,000 days. A pair added to the settings later starts from the saved day, so run a full refresh after adding one.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
