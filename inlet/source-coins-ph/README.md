# Inlet source: Coins.ph

Reads [Coins.ph](https://coins-docs.github.io)'s public exchange API into a warehouse: its spot symbols and 24 hour tickers, and the recent trades and daily candles of the symbols you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Coins.ph's API documentation, in the shape it documents. This source has **not been run against a real Coins.ph account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coins-ph-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Coins.ph**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the list of symbols.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | `BTCPHP,ETHPHP` | Symbols, separated by commas, such as BTCPHP, to read trades and candles of. Empty leaves those streams out. |
| Start date | none | The first day of daily candles to read. Empty starts 30 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | One row per symbol: base and quote, status, precision, order types and filters as JSON |
| `tickers` | `symbol`, `close_time` |  | One row per symbol each time it is read: last, bid, ask, open, high, low, 24 hour volume and trade count |
| `trades` | `symbol`, `id` | `time` | One row per recent public trade of the chosen symbols: price, quantity and time |
| `candles` | `symbol`, `open_time` | `open_time` | One row per day per chosen symbol: open, high, low, close, volume and trade count |

trades reads the last 1000 trades of each symbol and keeps the ones newer than the last sync, so a gap longer than that is not filled. candles asks from the saved day, up to 1000 days. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
