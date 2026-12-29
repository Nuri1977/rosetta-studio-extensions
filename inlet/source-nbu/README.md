# Inlet source: National Bank of Ukraine

Reads the [National Bank of Ukraine](https://bank.gov.ua/en/open-data/api-dev)'s open data API into a warehouse: today's official exchange rates of the hryvnia, and the same rates day by day from a start date, for every currency or the ones you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from National Bank of Ukraine's API documentation, in the shape it documents. This source has **not been run against a real National Bank of Ukraine account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nbu-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → National Bank of Ukraine**, and fill in the form.

## Signing in

Nothing: the API is open and needs no key.

**Test source** asks for today's rates.

## Settings

| Field | Default | Notes |
|---|---|---|
| Start date | none | The first day of rate history to read. Empty starts 30 days ago; an early day reads that history too (one request per 31 days). |
| Currencies | none | Currency codes, separated by commas, such as USD,EUR, to keep in the history. Empty keeps every currency. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `exchange_rates` | `exchange_date`, `cc` |  | One row per currency in today's list: its code, number, Ukrainian name and rate |
| `exchange_rate_history` | `exchange_date`, `cc` | `exchange_date` | One row per day and currency: rate for the number of units, rate per unit, English name and group |

exchange_rate_history asks for 31 days at a time from the saved day, and reads that day again. Currencies keeps only the codes you list; the bank's other lists (bank statistics, monetary data) are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
