# Inlet source: BtcTurk

Reads market data from the crypto exchange [BtcTurk](https://www.btcturk.com/): every trading pair with its limits, the currencies, the 24-hour ticker of every pair and the latest public trades of the pairs you pick, into a warehouse, through the public [BtcTurk API](https://docs.btcturk.com/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BtcTurk's API documentation, in the shape it documents. This source has **not been run against a real BtcTurk account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-btcturk-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BtcTurk**, and fill in the form.

## Signing in

The market data is public, so this source needs no account or key. List the **Pairs for trades**, like BTCTRY,ETHTRY.

**Test source** reads the ticker of the first pair.

## Settings

| Field | Default | Notes |
|---|---|---|
| Pairs for trades | `BTCTRY,ETHTRY` | Pair symbols separated by commas, like BTCTRY or USDTTRY. Empty leaves the trades stream out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `pairs` | `id` |  | Every trading pair: numerator and denominator, status, scales, order limits, methods and filters |
| `currencies` | `id` |  | Every currency: symbol, name, type, precision and deposit and withdrawal minimums |
| `tickers` | `pair` |  | The 24-hour ticker of every pair: last, high, low, bid, ask, open, volume, average and change |
| `trades` | `tid` | `date` | The latest 50 public trades of each pair you pick: trade id, time, price, amount and side |

Pairs, currencies and tickers are read whole on each sync. BtcTurk gives only the latest 50 trades of a pair, so trades keep what is new since the last saved trade; sync often to keep a full history.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
