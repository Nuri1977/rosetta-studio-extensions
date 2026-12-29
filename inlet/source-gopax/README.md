# Inlet source: GOPAX

Reads the public REST API of [GOPAX](https://gopax.github.io/API/index.en.html), a Korean crypto exchange, into a warehouse: its assets, trading pairs and their 24 hour figures, and the recent trades and daily candles of the pairs you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from GOPAX's API documentation, in the shape it documents. This source has **not been run against a real GOPAX account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gopax-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → GOPAX**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the list of assets.

## Settings

| Field | Default | Notes |
|---|---|---|
| Trading pairs | `BTC-KRW,ETH-KRW` | Trading pairs, separated by commas, such as BTC-KRW, to read recent trades and daily candles of. Empty leaves those out. |
| Start date | none | The first day (YYYY-MM-DD) to read daily candles from. Empty reads the last 365 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `assets` | `id` |  | One row per asset: name, decimal places, withdrawal fee and minimum |
| `trading_pairs` | `name` |  | One row per pair: base and quote asset, scales, minimum price, order limits and fees |
| `pair_stats` | `name` |  | One row per pair: 24 hour open, high, low, close and volume, and when they were taken |
| `trades` | `pair`, `id` | `traded_at` | One row per recent public trade of the chosen pairs: id, price, amount, taker side and time |
| `candles_daily` | `pair`, `time` | `time` | One row per pair per day: open, high, low, close and volume |

trades reads the last 100 trades of each pair and keeps the ones newer than the last sync, so a gap longer than that is not filled. candles_daily reads again the last day, which is still open. Prices of KRW pairs are in Korean won. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
