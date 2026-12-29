# Inlet source: BingX

Reads market data from the crypto exchange [BingX](https://bingx.com/): every spot pair with its limits, the 24-hour ticker of every spot pair, the perpetual contracts with their fees and the latest public trades of the pairs you pick, into a warehouse, through the public [BingX API](https://bingx-api.github.io/docs/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BingX's API documentation, in the shape it documents. This source has **not been run against a real BingX account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bingx-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BingX**, and fill in the form.

## Signing in

The market data is public, so this source needs no account or key. List the **Pairs for trades**, base first, like BTC-USDT.

**Test source** reads one trade of the first pair.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs for trades | `BTC-USDT,ETH-USDT` | Spot pairs separated by commas, base first, like BTC-USDT. Empty leaves the trades stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | Every spot pair: status, quantity and notional limits, tick and step size and trading switches |
| `tickers` | `symbol` |  | The 24-hour ticker of every spot pair: open, high, low, last, change, volumes and best ask and bid |
| `contracts` | `symbol` |  | Every perpetual contract: asset, currency, precision, fees and minimums |
| `trades` | `symbol`, `id` | `time` | The latest 100 public trades of each pair you pick: trade id, price, quantity, time and side |

Pairs, tickers and contracts are read whole on each sync. BingX gives only the latest 100 trades of a pair, so trades keep what is new since the last saved trade; sync often to keep a full history. BingX refuses a request with a code in an HTTP 200 answer; the hook turns that into an error with its text.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
