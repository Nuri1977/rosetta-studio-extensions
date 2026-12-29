# Inlet source: YoBit

Reads [YoBit](https://yobit.net/en/api)'s public API v3 into a warehouse: its trading pairs, and the tickers and recent public trades of the pairs you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from YoBit's API documentation, in the shape it documents. This source has **not been run against a real YoBit account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-yobit-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → YoBit**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the list of pairs.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs | `btc_usd,eth_btc` | Pairs, separated by commas, such as btc_usd or eth_btc, to read the tickers and trades of. Empty leaves those streams out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `pairs` | `pair` |  | One row per pair: decimal places, price and amount limits, fees and whether it is hidden |
| `tickers` | `pair`, `updated` |  | One row per chosen pair each time it is read: last, buy, sell, high, low, average and 24 hour volume |
| `trades` | `pair`, `tid` | `traded_at` | One row per recent public trade of the chosen pairs: side, price, amount and time |

trades reads the last 2000 trades of each pair and keeps the ones newer than the last sync, so a gap longer than that is not filled. tickers leaves out pairs YoBit does not know. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
