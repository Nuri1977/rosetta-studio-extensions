# Inlet source: BigONE

Reads [BigONE](https://open.big.one)'s public API into a warehouse: its asset pairs and tickers, and the recent public trades and daily candles of the pairs you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BigONE's API documentation, in the shape it documents. This source has **not been run against a real BigONE account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bigone-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BigONE**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the list of asset pairs.

## Settings

| Field | Default | Notes |
|---|---|---|
| Asset pairs | `BTC-USDT,ETH-USDT` | Pairs, separated by commas, such as BTC-USDT, to read the trades and candles of. Empty leaves those out. |
| Start date | none | The first day of candles to keep on later syncs. The first sync reads up to the latest 500 days. Empty starts 30 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `asset_pairs` | `id` |  | One row per asset pair: base and quote asset, scales and order value limits |
| `tickers` | `asset_pair_name`, `read_at` |  | One row per pair each time it is read: open, high, low, close, volume, best bid and ask |
| `trades` | `asset_pair_name`, `id` | `created_at` | One row per recent public trade of the chosen pairs: price, amount, taker side and time |
| `candles` | `asset_pair_name`, `time` | `time` | One row per pair and day: open, high, low, close and volume |

trades reads the latest public trades of each pair on each sync (BigONE gives no older ones), so run it often to keep every trade. candles reads up to 500 daily candles from the saved day. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
