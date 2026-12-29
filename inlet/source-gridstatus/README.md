# Inlet source: Grid Status

Reads electricity grid data from [Grid Status](https://www.gridstatus.io/), which gathers load, fuel mix, prices, forecasts and more from the US and Canadian grid operators (ERCOT, CAISO, PJM, MISO, NYISO, ISO-NE, SPP, IESO and others) into one API: the list of datasets and the rows of the datasets you pick, into a warehouse, through the [Grid Status API](https://docs.gridstatus.io/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Grid Status's API documentation, in the shape it documents. This source has **not been run against a real Grid Status account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gridstatus-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Grid Status**, and fill in the form.

## Signing in

Create a Grid Status account, copy the **API key** from its settings page and paste it here; it is sent in the x-api-key header. List the **Datasets** to read by their ids, like ercot_fuel_mix.

**Test source** reads one row of the first dataset.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your Grid Status API key, from the settings page of your Grid Status account. It is sent in the x-api-key header. |
| Datasets | required | Dataset ids separated by commas, like ercot_fuel_mix, caiso_load or pjm_lmp_real_time_5_min. The datasets list always has every dataset. |
| Start date | none | The first day of rows to read. Empty starts 7 days ago. Large datasets use up the monthly row allowance of a plan quickly. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `datasets` | `id` |  | Every Grid Status dataset: id, name, description, source, first and last available time, key and time columns, frequency and columns |
| `rows` | `dataset`, `interval_start_utc`, `row_key` | `interval_start_utc` | The rows of each dataset you pick, from the start date: interval start and end, a key from the row's text columns and every column as JSON |

Rows are read 1,000 a request with Grid Status's cursor, one dataset at a time, from the start date or from the last saved interval, which is read again. Every dataset has columns of its own, so each row is kept whole in the values column; pick fields out of it in a dbt model. Plans have a monthly row allowance, so start with a recent start date.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
