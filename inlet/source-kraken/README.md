# Inlet source: Kraken

Reads public market data from [Kraken](https://www.kraken.com/) into a warehouse: every asset and trading pair with its trading rules, the ticker of chosen pairs (or all of them), and daily price candles (open, high, low, close, volume) of the pairs you name.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Kraken's API documentation, in the shape it documents. This source has **not been run against a real Kraken account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kraken-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Kraken**, and fill in the form.

## Signing in

Nothing: these are Kraken's public market data calls, which need no API key. Kraken limits how often they can be called, and the core waits and tries again when it is told to slow down.

**Test source** reads the tickers of the pairs in the settings, so a misspelt pair shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs | `XBTUSD,ETHUSD` | Kraken pair names separated by commas, such as XBTUSD or ETHEUR (the altname column of the asset_pairs stream). They pick the tickers and the price candles to read. Empty reads every ticker and no candles. |
| Start date | none | The first day of candles to read. Kraken gives at most the last 720 days. Empty starts 720 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `assets` | `asset` |  | One row per asset, with its decimals and status |
| `asset_pairs` | `pair` |  | One row per trading pair, with order minimums, fees and leverage |
| `ticker` | `pair` |  | One row per pair: best ask and bid, last trade, 24-hour volume, high and low |
| `ohlc_daily` | `pair`, `time` | `time` | One row per pair named in the settings and day: open, high, low, close, volume-weighted price and trade count |

Kraken answers refused calls with HTTP 200 and an error list; the source stops the read with that error. Candles are read from a day before the saved candle, because Kraken's last candle of a pair is still forming. Kraken gives at most the last 720 candles, so a start date further back starts 720 days ago. A pair added to the settings later starts from the saved day, so run a full refresh after adding one.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
