# Inlet source: dYdX

Reads the public indexer API v4 of [dYdX Chain](https://docs.dydx.xyz) into a warehouse: its perpetual markets with oracle price, margin fractions and open interest, and the recent trades, daily candles and hourly funding of the markets you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from dYdX's API documentation, in the shape it documents. This source has **not been run against a real dYdX account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-dydx-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → dYdX**, and fill in the form.

## Signing in

Nothing: the indexer needs no key. Point **Indexer address** elsewhere only for the testnet or an indexer you run.

**Test source** asks for one perpetual market.

## Settings

| Field | Default | Notes |
|---|---|---|
| Markets | `BTC-USD,ETH-USD` | Markets, separated by commas, such as BTC-USD, to read trades, candles and funding of. Empty leaves those out. |
| Start date | none | The first day (YYYY-MM-DD) to read daily candles from. Empty reads the last 365 days. |
| Indexer address | `https://indexer.dydx.trade/v4` | The indexer to read from. Change it only for the testnet or your own indexer. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `perpetual_markets` | `ticker` |  | One row per market: status, oracle price, 24 hour change, volume and trades, next funding rate, margin fractions, open interest, tick and step size |
| `trades` | `id` | `created_at` | One row per recent trade of the chosen markets: side, size, price, order type, time and block height |
| `candles_daily` | `market`, `started_at` | `started_at` | One row per market per day: open, high, low, close, volumes, trades and starting open interest |
| `historical_funding` | `market`, `effective_at` | `effective_at` | One row per market per hour: funding rate, oracle price, time and block height |

trades and historical_funding read the last 100 entries of each market and keep the ones newer than the last sync, so a gap longer than that is not filled. candles_daily reads up to 100 days per sync from where the last one stopped, again reading the last day, which is still open. Account data (subaccounts, orders, fills) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
