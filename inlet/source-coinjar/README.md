# Inlet source: CoinJar

Reads public market data from [CoinJar Exchange](https://docs.exchange.coinjar.com/)'s API into a warehouse: the products and their currencies, and for the products you choose their tickers, recent trades and daily candles.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CoinJar's API documentation, in the shape it documents. This source has **not been run against a real CoinJar account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coinjar-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CoinJar**, and fill in the form.

## Signing in

Nothing: these are public endpoints and need no key.

**Test source** asks for the products.

## Settings

| Field | Default | Notes |
|---|---|---|
| Products | `BTCAUD,ETHAUD` | Product ids, separated by commas, such as BTCAUD or ETHAUD, to read tickers, trades and candles of. Empty leaves those streams out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `products` | `id` |  | One row per product: name, base and counter currencies, tick size, decimals and trading state |
| `tickers` | `product_id`, `current_time` |  | One row per product and read: bid, ask, last, prior close, volumes, status and session |
| `trades` | `product_id`, `tid` | `timestamp` | One row per recent trade of a chosen product: id, price, size, value, taker side and time |
| `candles` | `product_id`, `time` | `time` | One row per product and day: open, high, low, close and volume |

trades and candles take what the API gives on each sync (its latest trades and its daily candles) and keep the ones from the saved time on, so syncs far apart can leave a gap in trades. Prices and sizes come as text and are read as numbers; account data, which needs a key, is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
