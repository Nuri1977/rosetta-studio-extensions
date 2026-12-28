# Inlet source: Bitget

Reads public spot market data from the [Bitget](https://www.bitget.com/api-doc/spot/intro) exchange into a warehouse: every spot trading pair with its fees, precision and limits, every coin with its chains, the 24-hour ticker of every pair, and the candles (open, high, low, close and volumes) of the pairs you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Bitget's API documentation, in the shape it documents. This source has **not been run against a real Bitget account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bitget-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bitget**, and fill in the form.

## Signing in

Nothing: the market data API is public and needs no key.

**Test source** asks Bitget for its server time.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs for candles | `BTCUSDT,ETHUSDT` | Spot trading pairs, separated by commas, such as BTCUSDT. Empty leaves the candles stream out. |
| Candle length | `1h` | How long each candle is. |
| Start date | none | The first day of candles to read. Empty starts 30 days ago. Bitget keeps only recent candles for short lengths (about a month of 1min candles). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | One row per spot pair: base and quote coin, status, trade limits, fees, precisions and price limits |
| `coins` | `coin_id` |  | One row per coin: id, transfer flag and its chains (as JSON) |
| `tickers` | `symbol`, `ts` |  | One row per pair and ticker time: last price, 24-hour open, high, low, volumes, best bid and ask, and changes |
| `candles` | `symbol`, `open_time` | `open_time` | One row per pair and open time: length, open, high, low, close and volumes (only for the pairs you list) |

candles reads from the saved open time to now, up to 1,000 candles a request, so the last candle is read again and replaced under the key. Bitget keeps only recent candles for short lengths (about a month of 1min candles, a year of 15min); an earlier start date gives no rows for that time. Bitget sends numbers as text; they are read as numbers.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
