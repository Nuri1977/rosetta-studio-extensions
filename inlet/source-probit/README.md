# Inlet source: ProBit

Reads [ProBit Global](https://docs-en.probit.com)'s public API into a warehouse: its markets and currencies, and the tickers, trades and daily candles of the markets you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ProBit's API documentation, in the shape it documents. This source has **not been run against a real ProBit account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-probit-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ProBit**, and fill in the form.

## Signing in

Nothing: the public market data needs no key.

**Test source** asks for the list of markets.

## Settings

| Field | Default | Notes |
|---|---|---|
| Markets | `BTC-USDT,ETH-USDT` | Market ids, separated by commas, such as BTC-USDT, to read tickers, trades and candles of. Empty leaves those streams out. |
| Start date | none | The first day of trades and daily candles to read. Empty starts 1 day ago for trades and 30 days ago for candles. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `markets` | `id` |  | One row per market: base and quote currency, price and quantity limits, precision, fees and status |
| `currencies` | `id` |  | One row per currency: English name, platform, precision, withdrawal minimum and fees (kept whole) and whether deposits and withdrawals are suspended |
| `tickers` | `market_id`, `time` |  | One row per chosen market each time it is read: last price, low, high, change and volumes |
| `trades` | `market_id`, `id` | `time` | One row per trade of the chosen markets: price, quantity, side, tick direction and time |
| `candles` | `market_id`, `start_time` | `start_time` | One row per market and day: open, close, low, high and volumes |

trades asks for up to 10,000 trades from the saved time to now; candles asks for up to 1,000 days from the saved day. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
