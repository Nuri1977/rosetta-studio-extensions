# Inlet source: Coinmate

Reads public market data from [Coinmate](https://coinmate.docs.apiary.io/)'s API into a warehouse: the trading pairs with their precision and smallest amount, the tickers of every pair, and the transactions of the last day of the pairs you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Coinmate's API documentation, in the shape it documents. This source has **not been run against a real Coinmate account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coinmate-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Coinmate**, and fill in the form.

## Signing in

Nothing: these are public endpoints and need no key.

**Test source** asks for the trading pairs.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs | `BTC_EUR,BTC_CZK` | Currency pairs, separated by commas, such as BTC_EUR, to read transactions of. Empty leaves that stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `trading_pairs` | `name` |  | One row per pair: currencies, price and amount decimals and the smallest amount |
| `tickers` | `pair` |  | One row per pair: last, high, low, amount, bid, ask, change, open and the time |
| `transactions` | `transaction_id` | `timestamp` | One row per transaction of a chosen pair: id, pair, time, price, amount and side |

transactions asks for the last 24 hours of each pair and keeps the ones from the saved time on, so syncs more than a day apart leave a gap.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
