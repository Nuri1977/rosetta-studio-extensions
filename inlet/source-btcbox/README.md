# Inlet source: BtcBox

Reads [BtcBox](https://www.btcbox.co.jp/help/api)'s public API v1 into a warehouse: the tickers, order books and recent public trades of the coins you choose, each traded against the Japanese yen.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BtcBox's API documentation, in the shape it documents. This source has **not been run against a real BtcBox account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-btcbox-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BtcBox**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the ticker of the first coin.

## Settings

| Field | Default | Notes |
|---|---|---|
| Coins | required | Coins, separated by commas, such as btc, eth, ltc or bch, each traded against the yen. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `tickers` | `coin` |  | One row per coin: last price, best bid and ask, 24 hour high, low and volume (replaced on each sync) |
| `order_book` | `coin`, `side`, `price` |  | One row per price level per coin: side, price and amount (a level that has gone stays until a full refresh) |
| `trades` | `coin`, `tid` | `traded_at` | One row per recent public trade of the chosen coins: price, amount, side and time |

trades reads the recent trades BtcBox lists for each coin and keeps the ones newer than the last sync, so a gap longer than that list is not filled. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
