# Inlet source: WazirX

Reads market data from the crypto exchange [WazirX](https://wazirx.com/): every trading pair with its precision and filters, the 24-hour ticker of every pair and the latest public trades of the pairs you pick, into a warehouse, through the public [WazirX API](https://docs.wazirx.com/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from WazirX's API documentation, in the shape it documents. This source has **not been run against a real WazirX account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-wazirx-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → WazirX**, and fill in the form.

## Signing in

The market data is public, so this source needs no account or key. List the **Pairs for trades**, like btcinr,usdtinr.

**Test source** reads the ticker of the first pair.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs for trades | `btcinr,usdtinr` | Pair symbols separated by commas, like btcinr or ethusdt. Empty leaves the trades stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `symbols` | `symbol` |  | Every trading pair: base and quote asset, status, precision, order types and filters |
| `tickers` | `symbol` |  | The 24-hour ticker of every pair: open, low, high, last, volume, bid and ask |
| `trades` | `symbol`, `id` | `time` | The latest 1,000 public trades of each pair you pick: trade id, price, quantity, quote quantity, time and side |

Pairs and tickers are read whole on each sync. WazirX gives only the latest 1,000 trades of a pair, so trades keep what is new since the last saved trade; sync often to keep a full history.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
