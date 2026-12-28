# Inlet source: Gate

Reads the spot trading pairs you pick on the crypto exchange [Gate](https://www.gate.com/) (Gate.io), with their trading rules, their 24-hour tickers and their daily price candles, into a warehouse, through the public [Gate API v4](https://www.gate.com/docs/developers/apiv4/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Gate's API documentation, in the shape it documents. This source has **not been run against a real Gate account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gate-io-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Gate**, and fill in the form.

## Signing in

The market data is public, so this source needs no account or key. List the **Pairs** to read, like BTC_USDT,ETH_USDT.

**Test source** reads the first pair's ticker.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs | required | Gate spot pairs separated by commas, like BTC_USDT or GT_USDT. They pick the pairs, tickers and candles to read. |
| Start date | none | The first day of candles to read. Empty starts on Jan 1 2024. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `currency_pairs` | `id` |  | Each pair you pick: base and quote coins, trading status, fee, precision, smallest and largest order, and when trading started |
| `tickers` | `currency_pair` |  | The 24-hour ticker of each pair: last price, best bid and ask, change, high, low and volumes |
| `candles_daily` | `currency_pair`, `open_time` | `open_time` | Daily candles of each pair: open, high, low, close and volumes, and whether the day is closed |

Pairs and tickers are read whole on each sync. Candles are read up to 1000 days a request and go on from a day before the last saved candle, so today's open candle is read again until it closes.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
