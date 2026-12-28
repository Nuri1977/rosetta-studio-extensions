# Inlet source: BitMEX

Reads the contracts you pick on the crypto derivatives exchange [BitMEX](https://www.bitmex.com/) (instrument details, prices, fees and open interest), their funding rate history and their daily trade buckets (open, high, low, close, volume), into a warehouse, through the public [BitMEX REST API](https://www.bitmex.com/app/restAPI).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BitMEX's API documentation, in the shape it documents. This source has **not been run against a real BitMEX account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bitmex-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BitMEX**, and fill in the form.

## Signing in

The market data is public, so this source needs no account or key. List the **Contracts** to read, like XBTUSD,ETHUSD. BitMEX allows about 30 requests a minute without a key; the source waits and tries again when it is told to slow down.

**Test source** reads the first contract's instrument.

## Settings

| Field | Default | Notes |
|---|---|---|
| Contracts | required | BitMEX contract symbols separated by commas, like XBTUSD, ETHUSD or XBTUSDT. They pick the instruments, funding and daily buckets to read. |
| Start date | none | The first day of funding and daily buckets to read. Empty starts on Jan 1 2024. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `instruments` | `symbol` |  | Each contract you pick: type, state, listing and expiry, currencies, tick and lot size, fees, funding rate, last and mark price, open interest and 24-hour volume |
| `funding` | `symbol`, `timestamp` | `timestamp` | One row per funding time of each contract (every 8 hours for perpetuals): the rate and its daily figure |
| `trade_buckets_daily` | `symbol`, `timestamp` | `timestamp` | Daily trade buckets of each contract, stamped at the end of the day: open, high, low, close, trades, volume, VWAP and turnover |

Instruments are read whole on each sync. Funding and daily buckets are read 500 a request, oldest first, and go on from a day before the last saved time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
