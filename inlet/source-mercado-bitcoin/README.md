# Inlet source: Mercado Bitcoin

Reads [Mercado Bitcoin](https://api.mercadobitcoin.net/api/v4/docs)'s public API v4 into a warehouse: its symbols, and the tickers, trades and daily candles of the symbols you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Mercado Bitcoin's API documentation, in the shape it documents. This source has **not been run against a real Mercado Bitcoin account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mercado-bitcoin-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mercado Bitcoin**, and fill in the form.

## Signing in

Nothing: the public market data needs no key.

**Test source** asks for the list of symbols.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | `BTC-BRL,ETH-BRL` | Symbols, separated by commas, such as BTC-BRL or ETH-BRL, to read tickers, trades and candles of. Empty leaves those streams out. |
| Start date | none | The first day of trades and daily candles to read. Empty starts 1 day ago for trades and 30 days ago for candles. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | One row per symbol: description, base and quote currency, price scale, fees and minimums |
| `tickers` | `pair`, `date` |  | One row per chosen symbol each time it is read: last, buy, sell, open, high, low and volume |
| `trades` | `symbol`, `tid` | `date` | One row per trade of the chosen symbols: type, price, amount and time |
| `candles` | `symbol`, `time` | `time` | One row per symbol and day: open, high, low, close and volume |

trades asks for up to 1,000 trades from the saved time; candles asks from the saved day to now. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
