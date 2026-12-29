# Inlet source: bitFlyer

Reads public market data from [bitFlyer](https://lightning.bitflyer.com/docs?lang=en) Lightning's API into a warehouse: the markets, and for the products you choose their tickers, executions (trades) and board states.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from bitFlyer's API documentation, in the shape it documents. This source has **not been run against a real bitFlyer account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bitflyer-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → bitFlyer**, and fill in the form.

## Signing in

Nothing: these are public endpoints and need no key.

**Test source** asks for the exchange's health.

## Settings

| Field | Default | Notes |
|---|---|---|
| Products | `BTC_JPY,ETH_JPY` | Product codes, separated by commas, such as BTC_JPY or FX_BTC_JPY, to read tickers, executions and board states of. Empty leaves those streams out. |
| Executions start | none | The first day of executions to read. Empty starts 24 hours ago. bitFlyer keeps only recent executions, and a busy product has many, so an early day makes a long first sync. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `markets` | `product_code` |  | One row per product: code, alias and market type (Spot, FX or Futures) |
| `tickers` | `product_code`, `tick_id` |  | One row per product and tick: best bid and ask with sizes, depths, last price and volumes |
| `executions` | `product_code`, `id` | `exec_date` | One row per execution of a chosen product: id, side, price, size, time and the order ids |
| `board_states` | `product_code` |  | One row per product: health, state and settlement price near expiry |

executions pages back from the newest, 500 at a time, until it reaches the saved execution time (or Executions start on the first sync) and reads that time again. Times come without a time zone and are kept as UTC, as bitFlyer documents.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
