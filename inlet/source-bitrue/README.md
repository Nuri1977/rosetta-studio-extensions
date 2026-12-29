# Inlet source: Bitrue

Reads public spot market data from [Bitrue](https://github.com/Bitrue-exchange/Spot-official-api-docs)'s API into a warehouse: the symbols with their precision, order types and filters, the 24-hour ticker of every symbol, and the recent trades of the symbols you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Bitrue's API documentation, in the shape it documents. This source has **not been run against a real Bitrue account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bitrue-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bitrue**, and fill in the form.

## Signing in

Nothing: these are public endpoints and need no key.

**Test source** asks for the server time.

## Settings

| Field | Default | Notes |
|---|---|---|
| Symbols | `BTCUSDT,ETHUSDT` | Symbols, separated by commas, such as BTCUSDT, to read recent trades of. Empty leaves that stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | One row per symbol: status, assets, precisions, iceberg orders, and order types and filters as JSON |
| `tickers` | `symbol` |  | One row per symbol: price change, average, previous close, last, bid, ask, open, high and low, volumes, the window times and trade ids |
| `trades` | `symbol`, `id` | `time` | One row per recent trade of a chosen symbol: id, price, amount, time and whether the buyer was the maker |

The API gives only the last trades of a symbol (up to 1,000), so trades keeps the ones from the saved time on each sync, and syncs far apart leave a gap.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
