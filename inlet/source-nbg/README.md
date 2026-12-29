# Inlet source: National Bank of Georgia

Reads the [National Bank of Georgia](https://nbg.gov.ge/en/monetary-policy/currency)'s official exchange rates of the lari into a warehouse: today's rates, and the rates day by day from a start date, for every currency or the ones you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from National Bank of Georgia's API documentation, in the shape it documents. This source has **not been run against a real National Bank of Georgia account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nbg-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → National Bank of Georgia**, and fill in the form.

## Signing in

Nothing: the rates are open and need no key.

**Test source** asks for today's rates.

## Settings

| Field | Default | Notes |
|---|---|---|
| Start date | none | The first day of rate history to read. Empty starts 30 days ago; an early day reads that history too (one request per day). |
| Currencies | none | Currency codes, separated by commas, such as USD,EUR. Empty reads every currency the bank quotes. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `currencies` | `valid_from_date`, `code` |  | One row per currency in today's list: quantity, rate, change, name and the day it is valid for |
| `exchange_rates` | `valid_from_date`, `code` | `valid_from_date` | One row per day and currency: the same fields, from the start date on |

exchange_rates asks for one day at a time from the saved day on. A day the bank sets no rate for (a weekend or holiday) answers with the rate before it, which has the same day and key, so it is not written twice.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
