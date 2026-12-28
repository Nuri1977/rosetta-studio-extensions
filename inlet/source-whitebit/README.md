# Inlet source: WhiteBIT

Reads public market data from [WhiteBIT](https://docs.whitebit.com/)'s API v4 into a warehouse: the markets and their fees and limits, the assets with their deposit and withdrawal limits, the tickers of every market, and the recent trades of the markets you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from WhiteBIT's API documentation, in the shape it documents. This source has **not been run against a real WhiteBIT account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-whitebit-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → WhiteBIT**, and fill in the form.

## Signing in

Nothing: these are public endpoints and need no key.

**Test source** asks for the server time.

## Settings

| Field | Default | Notes |
|---|---|---|
| Markets | `BTC_USDT,ETH_USDT` | Markets, separated by commas, such as BTC_USDT or ETH_EUR, to read recent trades of. Empty leaves that stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `markets` | `name` |  | One row per market: assets, precisions, fees, order limits, whether trading is on, and type |
| `assets` | `asset` |  | One row per asset: name, deposit and withdrawal switches and limits, fees and networks |
| `tickers` | `market` |  | One row per market: last price, volumes, whether it is frozen, and the 24-hour change |
| `trades` | `market`, `trade_id` | `trade_timestamp` | One row per recent trade of a chosen market: id, price, volumes, time and side |

The API gives only the last trades of a market (up to 100), so trades keeps the ones from the saved time on each sync, and syncs far apart leave a gap. Prices and amounts come as text and are read as numbers.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
