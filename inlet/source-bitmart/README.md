# Inlet source: BitMart

Reads [BitMart](https://developer-pro.bitmart.com)'s public spot API into a warehouse: its symbols, currencies and tickers, and the recent trades and daily candles of the symbols you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BitMart's API documentation, in the shape it documents. This source has **not been run against a real BitMart account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bitmart-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BitMart**, and fill in the form.

## Signing in

Nothing: the public market API needs no key.

**Test source** asks for the symbol details.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | `BTC_USDT,ETH_USDT` | Spot symbols, separated by commas, such as BTC_USDT, to read trades and candles of. Empty leaves those streams out. |
| Start date | none | The first day of daily candles to read. Empty starts 30 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | One row per spot symbol: base and quote currency, sizes, precision and trading status |
| `currencies` | `currency` |  | One row per currency: name, network, and whether deposits and withdrawals are on |
| `tickers` | `symbol`, `ts` |  | One row per symbol each time it is read: last price, 24 hour volumes, open, high, low, change and best bid and ask |
| `trades` | `symbol`, `ts`, `price`, `size`, `side` | `ts` | One row per recent trade of the chosen symbols: time, price, size and side |
| `candles` | `symbol`, `time` | `time` | One row per symbol and day: open, high, low, close and volumes |

trades reads the latest 50 trades BitMart lists for each symbol and keeps those from the saved time on, so run it often to miss none; BitMart gives no trade id, so a trade's key is its time, price, size and side. candles asks from the saved day, 200 days at most. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
