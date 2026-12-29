# Inlet source: One Trading

Reads the public REST API of [One Trading](https://docs.onetrading.com), the European exchange that was Bitpanda Pro, into a warehouse: its currencies, instruments and market ticker, and the daily candles of the instruments you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from One Trading's API documentation, in the shape it documents. This source has **not been run against a real One Trading account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-one-trading-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → One Trading**, and fill in the form.

## Signing in

Nothing: the public endpoints need no key.

**Test source** asks for the list of currencies.

## Settings

| Field | Default | Notes |
|---|---|---|
| Instruments | `BTC_EUR,ETH_EUR` | Instruments, separated by commas, such as BTC_EUR, to read daily candles of. Empty leaves candles out. |
| Start date | none | The first day (YYYY-MM-DD) to read daily candles from. Empty reads the last 365 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `currencies` | `code` |  | One row per currency: code and decimal places |
| `instruments` | `instrument_code` |  | One row per instrument: base and quote currency, precisions, minimum order size and state |
| `market_ticker` | `instrument_code` |  | One row per instrument: last price, best bid and ask, 24 hour high, low, change and volumes, state |
| `candles_daily` | `instrument_code`, `time` | `time` | One row per instrument per day: open, high, low, close, volume and amount, timed at the end of the day |

candles_daily reads again the last day, which is still open. Recent trades and account data (balances, orders) are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
