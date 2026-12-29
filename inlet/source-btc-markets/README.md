# Inlet source: BTC Markets

Reads public market data from [BTC Markets](https://docs.btcmarkets.net/)' API v3 into a warehouse: the markets and their order limits, and for the markets you choose their tickers and trades.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BTC Markets's API documentation, in the shape it documents. This source has **not been run against a real BTC Markets account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-btc-markets-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BTC Markets**, and fill in the form.

## Signing in

Nothing: these are public endpoints and need no key.

**Test source** asks for the server time.

## Settings

| Field | Default | Notes |
|---|---|---|
| Markets | `BTC-AUD,ETH-AUD` | Market ids, separated by commas, such as BTC-AUD or ETH-AUD, to read tickers and trades of. Empty leaves those streams out. |
| Trades start | none | The first day of trades to read. Empty starts 24 hours ago; a busy market has many trades, so an early day makes a long first sync. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `markets` | `market_id` |  | One row per market: base and quote assets, order limits, decimals and status |
| `tickers` | `market_id`, `timestamp` |  | One row per market and read: best bid and ask, last price, 24-hour volumes, change, low and high |
| `trades` | `market_id`, `id` | `timestamp` | One row per trade of a chosen market: id, time, price, amount and side |

trades pages back from the newest, 200 at a time, until it reaches the saved trade time (or Trades start on the first sync) and reads that time again. Prices and amounts come as text and are read as numbers; account data (orders, balances), which needs a signed key, is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
