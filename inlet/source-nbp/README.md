# Inlet source: Narodowy Bank Polski

Reads public data from [Narodowy Bank Polski](https://api.nbp.pl/en.html) (the National Bank of Poland) into a warehouse: the average exchange rates of tables A (daily) and B (weekly), the buy and sell rates of table C, and the daily price of gold, all in Polish zloty.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Narodowy Bank Polski's API documentation, in the shape it documents. This source has **not been run against a real Narodowy Bank Polski account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nbp-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Narodowy Bank Polski**, and fill in the form.

## Signing in

Nothing: the API is public and needs no key.

**Test source** asks for the latest table A.

## Settings

| Field | Default | Notes |
|---|---|---|
| Start date | none | The first day to read. Empty starts 30 days ago; the API keeps rates from 2002 and gold prices from 2013 on (one request per 90 days). |
| Read table B | `true` | Off leaves out the weekly average rates of the less traded currencies. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `exchange_rates` | `table`, `effective_date`, `code` | `effective_date` | One row per table, day and currency: table number, currency name and average rate |
| `bid_ask_rates` | `effective_date`, `code` | `effective_date` | One row per day and currency of table C: trading day, buy rate and sell rate |
| `gold_prices` | `date` | `date` | One row per day: the price of a gram of gold |

Each stream asks for ranges of at most 90 days, from the saved day to today, and keeps only rows from the saved day on, so the last day is read again on each sync and replaced under the key. A range with nothing published (the API answers 404) is read as empty.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
