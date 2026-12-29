# Inlet source: BloFin

Reads [BloFin](https://docs.blofin.com)'s public market API into a warehouse: its perpetual contracts and tickers, and the recent trades and daily candles of the contracts you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BloFin's API documentation, in the shape it documents. This source has **not been run against a real BloFin account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-blofin-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BloFin**, and fill in the form.

## Signing in

Nothing: the public market API needs no key.

**Test source** asks for the list of contracts.

## Settings

| Field | Default | Notes |
|---|---|---|
| Contracts | `BTC-USDT,ETH-USDT` | Contract ids, separated by commas, such as BTC-USDT, to read trades and candles of. Empty leaves those streams out. |
| Start date | none | The first day of daily candles to read. Empty starts 30 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `instruments` | `inst_id` |  | One row per contract: base and quote, contract value, leverage, size limits, tick size and state |
| `tickers` | `inst_id`, `ts` |  | One row per contract each time it is read: last, bid, ask, 24 hour open, high, low and volume |
| `trades` | `inst_id`, `trade_id` | `ts` | One row per recent public trade of the chosen contracts: price, size, side and time |
| `candles` | `inst_id`, `time` | `time` | One row per day per chosen contract: open, high, low, close, volume, and whether the day has closed |

trades reads the last 100 trades of each contract and keeps the ones newer than the last sync, so a gap longer than that is not filled. candles asks for the days from the saved one on, so the open day is read again until it closes. Account data (positions, orders) is not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
