# Inlet source: XT.com

Reads [XT.com](https://doc.xt.com)'s public spot API v4 into a warehouse: its symbols, currencies and 24 hour tickers, and the recent trades and daily candles of the symbols you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from XT.com's API documentation, in the shape it documents. This source has **not been run against a real XT.com account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-xt-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → XT.com**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the list of symbols.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | `btc_usdt,eth_usdt` | Spot symbols, separated by commas, such as btc_usdt, to read trades and candles of. Empty leaves those streams out. |
| Start date | none | The first day of daily candles to read. Empty starts 30 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | One row per spot symbol: base and quote, state, precision, order types and filters as JSON |
| `currencies` | `currency` |  | One row per currency: name, precision, and whether deposits, withdrawals and transfers are on |
| `tickers` | `symbol`, `time` |  | One row per symbol each time it is read: last price, open, high, low, change and 24 hour volume |
| `trades` | `symbol`, `id` | `time` | One row per recent public trade of the chosen symbols: price, quantity, value and time |
| `candles` | `symbol`, `time` | `time` | One row per day per chosen symbol: open, high, low, close and volume |

trades reads the last 1000 trades of each symbol and keeps the ones newer than the last sync, so a gap longer than that is not filled. candles asks from the saved day, up to 1000 days. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
