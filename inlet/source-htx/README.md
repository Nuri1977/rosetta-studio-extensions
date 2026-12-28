# Inlet source: HTX (Huobi)

Reads public market data from the [HTX](https://www.htx.com/en-us/opend/newApiPages/) exchange (formerly Huobi) into a warehouse: every trading pair with its precision and order limits, every currency with its chains, the 24-hour ticker of every pair, and the candles (open, high, low, close and volume) of the pairs you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from HTX's API documentation, in the shape it documents. This source has **not been run against a real HTX account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-htx-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → HTX (Huobi)**, and fill in the form.

## Signing in

Nothing: the market data API is public and needs no key.

**Test source** asks HTX for its server time.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs for candles | `btcusdt,ethusdt` | Trading pairs, separated by commas, such as btcusdt. Empty leaves the candles stream out. |
| Candle period | `60min` | How long each candle is. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | One row per trading pair: base and quote currency, state, partition, precisions, order limits and leverage |
| `currencies` | `currency` |  | One row per currency: asset type, status and its chains (as JSON) |
| `tickers` | `symbol`, `read_at` |  | One row per pair and read: open, high, low and close over 24 hours, volumes, trade count, best bid and ask |
| `candles` | `symbol`, `open_time` | `open_time` | One row per pair and open time: period, open, high, low, close, volumes and trade count (only for the pairs you list) |

HTX answers the latest 2,000 candles of a pair and takes no start time, so candles keeps those from the saved open time on; sync at least once per 2,000 periods to keep every candle. tickers adds rows on each sync, one set per read. HTX answers refusals with status error on HTTP 200; the sync stops with its message.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
