# Inlet source: Czech National Bank

Reads public data from the [Czech National Bank](https://api.cnb.cz/cnbapi/swagger-ui.html)'s API into a warehouse: the daily exchange rates of the main currencies against the Czech koruna, and the monthly rates the bank declares for other currencies.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the Czech National Bank's API documentation, in the shape it documents. This source has **not been run against a real the Czech National Bank account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-cnb-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Czech National Bank**, and fill in the form.

## Signing in

Nothing: the API is public and needs no key.

**Test source** asks for today's list of rates.

## Settings

| Field | Default | Notes |
|---|---|---|
| Start date | none | The first day of rates to read. Empty starts 30 days ago; an early day such as 2020-01-01 reads that history too (one request per month). |
| Read other currencies | `true` | Off leaves out the monthly rates of currencies the bank does not quote every day. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `exchange_rates` | `valid_for`, `currency_code` |  | One row per day and currency: country, amount, rate in koruna and the list number |
| `other_rates` | `valid_for`, `currency_code` |  | One row per month and currency the bank does not quote daily: country, amount and rate |

Both streams ask one calendar month at a time, from the saved day's month to now, and keep only rates from the saved day on, so the last day is read again on each sync and replaced under the key. A rate is for the amount of the currency shown (100 for some currencies).

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
