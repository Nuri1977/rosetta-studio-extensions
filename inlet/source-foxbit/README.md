# Inlet source: Foxbit

Reads [Foxbit](https://docs.foxbit.com.br)'s public API into a warehouse: its currencies, markets and 24 hour tickers, and the public trades of the markets you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Foxbit's API documentation, in the shape it documents. This source has **not been run against a real Foxbit account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-foxbit-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Foxbit**, and fill in the form.

## Signing in

Nothing: the public market API needs no key.

**Test source** asks for the list of markets.

## Settings

| Field | Default | Notes |
|---|---|---|
| Markets | `btcbrl,ethbrl` | Market symbols, separated by commas, such as btcbrl, to read the trades of. Empty leaves trades out. |
| Start date | none | The first day of trades to read. Empty starts 1 day ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `currencies` | `symbol` |  | One row per currency: name, type, precision, category, and deposit and withdrawal limits and fee |
| `markets` | `symbol` |  | One row per market: base and quote, size and price steps, and default maker and taker fees |
| `tickers` | `market_symbol`, `read_at` |  | One row per market each time it is read: last trade, 24 hour open, high, low, volume and change, best bid and ask |
| `trades` | `market_symbol`, `id` | `created_at` | One row per public trade of the chosen markets: price, volume, taker side and time |

trades asks for the trades from the saved trade time to now, 200 at a time by page number. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
