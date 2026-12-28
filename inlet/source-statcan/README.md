# Inlet source: Statistics Canada

Reads official statistics from [Statistics Canada](https://www.statcan.gc.ca/en/developers/wds)'s Web Data Service into a warehouse: the data points of the vectors (time series) you choose, such as the consumer price index or the unemployment rate, the tables that changed on each day, and the list of every data table with its title, dates and subjects.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Statistics Canada's API documentation, in the shape it documents. This source has **not been run against a real Statistics Canada account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-statcan-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Statistics Canada**, and fill in the form.

## Signing in

Nothing: the Web Data Service is public and needs no key.

**Test source** asks the service for its code sets.

## Settings

| Field | Default | Notes |
|---|---|---|
| Vectors | none | Vector ids, separated by commas, such as v41690973 (the consumer price index). Empty leaves the vector_data stream out. |
| Start date | none | The first release day to read. Empty starts 30 days ago; an early day such as 1990-01-01 reads every data point of the vectors. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `vector_data` | `vector_id`, `ref_per` | `release_time` | One row per vector and reference period: the table and coordinate, the value with its decimals, scale, symbol and status codes, and when it was released |
| `changed_tables` | `product_id`, `release_time` | `release_time` | One row per table and release: which tables changed on each day |
| `tables` | `product_id` |  | One row per data table: id, old CANSIM id, English and French titles, first and last periods, last release, archive state, frequency, subjects and surveys |

vector_data asks for the points released since the saved time, so a revised value comes in again with its new release time and replaces the old one under the key. changed_tables reads one day a request. A vector id the service does not know answers FAILED and gives no rows; check the vector on the table's page. Release times are Eastern time as given by Statistics Canada.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
