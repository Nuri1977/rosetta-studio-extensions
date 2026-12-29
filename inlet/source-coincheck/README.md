# Inlet source: Coincheck

Reads public market data from [Coincheck](https://coincheck.com/documents/exchange/api)'s exchange API into a warehouse: the status of each pair, and for the pairs you choose their tickers, current rates and recent trades.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Coincheck's API documentation, in the shape it documents. This source has **not been run against a real Coincheck account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coincheck-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Coincheck**, and fill in the form.

## Signing in

Nothing: these are public endpoints and need no key.

**Test source** asks for the exchange status.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs | `btc_jpy,eth_jpy` | Pairs, separated by commas, such as btc_jpy or eth_jpy, to read tickers, rates and trades of. Empty leaves those streams out. |
| Trades start | none | The first day of trades to read. Empty starts 24 hours ago. Coincheck keeps only recent trades in this list. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `exchange_status` | `pair` |  | One row per pair: status, when it was read, and whether orders, market orders and cancels are open |
| `tickers` | `pair`, `timestamp` |  | One row per pair and read: last, bid, ask, high, low and volume |
| `rates` | `pair` |  | One row per pair: its current rate |
| `trades` | `id` | `created_at` | One row per trade of a chosen pair: id, side, rate, amount and time |

trades pages back from the newest, 100 at a time, until it reaches the saved trade time (or Trades start on the first sync) and reads that time again; Coincheck keeps only recent trades in this list, so a long gap leaves out the oldest. Rates and amounts come as text and are read as numbers.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
