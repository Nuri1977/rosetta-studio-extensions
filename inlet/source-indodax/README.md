# Inlet source: Indodax

Reads public market data from [Indodax](https://github.com/btcid/indodax-official-api-docs), the Indonesian crypto exchange, into a warehouse: the trading pairs and their limits, tickers, the price step of each pair, and the recent trades of the pairs you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Indodax's API documentation, in the shape it documents. This source has **not been run against a real Indodax account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-indodax-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Indodax**, and fill in the form.

## Signing in

Nothing: the public API needs no key.

**Test source** asks for the server time.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs | `btc_idr,eth_idr` | Pair ids, separated by commas, such as btc_idr or usdt_idr (the ticker_id of the pairs stream), to read recent trades of. Empty leaves the trades stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `pairs` | `id` |  | One row per pair: symbol, currencies, precision, minimum trade sizes, fee and status |
| `tickers` | `pair`, `server_time` |  | One row per pair and read: last, buy, sell, high, low and 24-hour volumes |
| `price_increments` | `pair` |  | One row per pair: the smallest step a price can move by |
| `trades` | `pair`, `tid` | `tid` | One row per recent trade of a chosen pair: id, time, price, amount and side |

trades reads the last trades the API keeps for each pair (about 150) and keeps only those from the saved trade id on, so trades between syncs far apart are missed on busy pairs. Prices and amounts come as text and are read as numbers.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
