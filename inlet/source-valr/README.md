# Inlet source: VALR

Reads [VALR](https://docs.valr.com)'s public API into a warehouse: its currencies, currency pairs and market summaries, and the public trades of the pairs you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from VALR's API documentation, in the shape it documents. This source has **not been run against a real VALR account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-valr-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → VALR**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the list of pairs.

## Settings

| Field | Default | Notes |
|---|---|---|
| Currency pairs | `BTCZAR,ETHZAR` | Pairs, separated by commas, such as BTCZAR or ETHZAR, to read the trades of. Empty leaves trades out. |
| Start date | none | The first day of trades to read. Empty starts 1 day ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `currencies` | `symbol` |  | One row per currency: symbol, names, decimal places and collateral weight |
| `pairs` | `symbol` |  | One row per currency pair: base and quote, limits, tick size and type |
| `market_summaries` | `currency_pair`, `created` |  | One row per pair each time it is read: bid, ask, last price, 24 hour volume, high and low |
| `trades` | `currency_pair`, `id` | `traded_at` | One row per public trade of the chosen pairs: price, quantity, taker side and time |

trades asks from the saved trade time and pages back 100 trades at a time with beforeId. VALR keeps only recent public trades, so an early start date may read less than you expect. Account data (balances, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
