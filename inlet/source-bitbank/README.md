# Inlet source: bitbank

Reads [bitbank](https://github.com/bitbankinc/bitbank-api-docs)'s public API into a warehouse: its currency pairs and tickers, and the recent trades and daily candles of the pairs you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from bitbank's API documentation, in the shape it documents. This source has **not been run against a real bitbank account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bitbank-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → bitbank**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the tickers.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs | `btc_jpy,eth_jpy` | Pairs, separated by commas, such as btc_jpy or eth_jpy, to read trades and candles of. Empty leaves those streams out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `pairs` | `name` |  | One row per pair: base and quote asset, fees, amount limits, digits and status |
| `tickers` | `pair`, `timestamp` |  | One row per pair each time it is read: sell, buy, high, low, open, last and volume |
| `transactions` | `pair`, `transaction_id` | `executed_at` | One row per recent trade of the chosen pairs: side, price, amount and time |
| `candles` | `pair`, `time` | `time` | One row per pair and day of this year: open, high, low, close and volume |

transactions reads the latest trades bitbank lists for each pair and keeps those from the saved time on, so run it often to miss none. candles reads the current year's daily candles. Account data (assets, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
