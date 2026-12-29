# Inlet source: NovaDAX

Reads [NovaDAX](https://doc.novadax.com)'s public API into a warehouse: its symbols and tickers, and the recent public trades and daily candles of the symbols you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NovaDAX's API documentation, in the shape it documents. This source has **not been run against a real NovaDAX account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-novadax-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NovaDAX**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the list of symbols.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | `BTC_BRL,ETH_BRL` | Symbols, separated by commas, such as BTC_BRL, to read the trades and candles of. Empty leaves those out. |
| Start date | none | The first day of candles to read. Empty starts 30 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | One row per symbol: base and quote currency, precisions and minimum order |
| `tickers` | `symbol`, `timestamp` |  | One row per symbol each time it changes: last price, best bid and ask, 24 hour open, high, low and volume |
| `trades` | `symbol`, `timestamp`, `price`, `amount`, `side` | `timestamp` | One row per recent public trade of the chosen symbols: price, amount, taker side and time |
| `candles` | `symbol`, `score` | `score` | One row per symbol and day: open, high, low, close, amount, volume and trade count |

NovaDAX's public trades carry no trade id, so a trade is keyed by its symbol, time, price, amount and side; two trades alike in all of these count as one. trades reads up to the latest 100 public trades on each sync (the public API gives no older ones), so run it often to keep every trade. candles asks for daily candles from the saved day to now; score is the start of the day. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
