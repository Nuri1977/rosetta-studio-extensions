# Inlet source: U.S. Treasury Fiscal Data

Reads three datasets that the U.S. Department of the Treasury publishes on [Fiscal Data](https://fiscaldata.treasury.gov/): the federal debt to the penny for each working day, the average interest rates on Treasury securities each month, and the exchange rates Treasury uses each quarter, into a warehouse, through the [Fiscal Data API](https://fiscaldata.treasury.gov/api-documentation/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from U.S. Treasury Fiscal Data's API documentation, in the shape it documents. This source has **not been run against a real U.S. Treasury Fiscal Data account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-fiscal-data-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → U.S. Treasury Fiscal Data**, and fill in the form.

## Signing in

The Fiscal Data API is open and needs no account or key. **Start date** says how far back to read; **Exchange rate countries** narrows the exchange rates.

**Test source** reads the latest debt figure.

## Settings

| Field | Default | Notes |
|---|---|---|
| Start date | none | Read records dated from this day on (YYYY-MM-DD). Empty reads the last two years. |
| Days read again | `31` | Each sync reads this many days before the last record date again, as Treasury sometimes revises recent figures. |
| Exchange rate countries | none | Only these countries in the exchange rates, separated by commas as Treasury writes them, like Canada,Mexico,Euro Zone. Empty reads every country. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `debt_to_penny` | `record_date` | `record_date` | One row per working day: debt held by the public, intragovernmental holdings and the total public debt outstanding, in dollars |
| `avg_interest_rates` | `record_date`, `security_type_desc`, `security_desc` | `record_date` | One row per month and kind of security: the average interest rate, in percent |
| `rates_of_exchange` | `record_date`, `country_currency_desc` | `record_date` | One row per quarter and country currency: how many units of it buy one U.S. dollar |

Each stream reads 1,000 records a request, filtered on `record_date` and sorted by it. Fiscal Data sends every value as text and a missing one as the text `null`; the source writes those as empty cells and the figures as numbers.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
