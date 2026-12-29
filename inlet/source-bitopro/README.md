# Inlet source: BitoPro

Reads [BitoPro](https://github.com/bitoex/bitopro-offical-api-docs)'s public API into a warehouse: its currencies, trading pairs and tickers, and the recent public trades and daily candles of the pairs you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BitoPro's API documentation, in the shape it documents. This source has **not been run against a real BitoPro account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bitopro-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BitoPro**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the list of trading pairs.

## Settings

| Field | Default | Notes |
|---|---|---|
| Trading pairs | `btc_twd,eth_twd` | Pairs, separated by commas, such as btc_twd, to read the trades and candles of. Empty leaves those out. |
| Start date | none | The first day of candles to read. Empty starts 30 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `currencies` | `currency` |  | One row per currency: withdrawal fee and limits, and whether deposits and withdrawals are open |
| `trading_pairs` | `pair` |  | One row per trading pair: base and quote, precisions, order limits and whether it is under maintenance |
| `tickers` | `pair`, `read_at` |  | One row per pair each time it is read: last price, 24 hour change, volume, high and low |
| `trades` | `pair`, `timestamp`, `price`, `amount`, `is_buyer` | `timestamp` | One row per recent public trade of the chosen pairs: price, amount, taker side and time |
| `candles` | `pair`, `timestamp` | `timestamp` | One row per pair and day: open, high, low, close and volume |

BitoPro's public trades carry no trade id, so a trade is keyed by its pair, second, price, amount and side; two trades alike in all of these count as one. trades reads the latest public trades on each sync (the public API gives no older ones), so run it often to keep every trade. candles asks for daily candles from the saved day to now. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
