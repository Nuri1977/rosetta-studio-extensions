# Inlet source: Pionex

Reads [Pionex](https://pionex-doc.gitbook.io/apidocs)'s public API into a warehouse: its spot symbols and 24 hour tickers, and the recent public trades and daily candles of the symbols you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Pionex's API documentation, in the shape it documents. This source has **not been run against a real Pionex account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-pionex-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Pionex**, and fill in the form.

## Signing in

Nothing: the public market API needs no key.

**Test source** asks for the list of symbols.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | `BTC_USDT,ETH_USDT` | Symbols, separated by commas, such as BTC_USDT, to read the trades and candles of. Empty leaves those out. |
| Start date | none | The first day of candles to keep on later syncs. The first sync reads up to the latest 500 days. Empty starts 30 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | One row per spot symbol: base and quote, precisions, trade size limits and whether it is open |
| `tickers` | `symbol`, `time` |  | One row per symbol each time it changes: 24 hour open, close, high, low, volume and trade count |
| `trades` | `symbol`, `trade_id` | `timestamp` | One row per recent public trade of the chosen symbols: price, size, taker side and time |
| `candles` | `symbol`, `time` | `time` | One row per symbol and day: open, high, low, close and volume |

trades reads up to the latest 500 public trades of each symbol on each sync (the public API gives no older ones), so run it often to keep every trade. candles reads up to the latest 500 daily candles and, on later syncs, keeps those from the saved day on. Account data (balances, orders, bots) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
