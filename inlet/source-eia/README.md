# Inlet source: EIA

Reads a chosen dataset's energy data (electricity sales and prices, petroleum and natural gas prices, coal and more), with its facets, frequencies and data columns, from the U.S. [Energy Information Administration](https://www.eia.gov/opendata/) into a warehouse, through its API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from EIA's API documentation, in the shape it documents. This source has **not been run against a real EIA account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-eia-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → EIA**, and fill in the form.

## Signing in

Register for a free **API key** at eia.gov/opendata and paste it in; it is sent as the `api_key` parameter. Pick the **Dataset** path and its **Data columns** from the EIA API browser. EIA allows about 5,000 rows a request and limits how fast a key may ask; the core waits when it is told to slow down.

**Test source** reads the dataset's description.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A free key from eia.gov/opendata (Register). It is sent as the api_key parameter. |
| Dataset | required | The dataset path as in the EIA API browser, like electricity/retail-sales or petroleum/pri/spt. |
| Data columns | none | The dataset's data columns to read, separated by commas, like price,sales (the API browser lists them). Empty reads value. |
| Frequency | `monthly` | The dataset's frequency, like monthly, quarterly, annual, weekly, daily or hourly. |
| Start period | none | First period to read, in the frequency's format, like 2020-01 for monthly or 2020 for annual. Empty reads all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `series_data` | `row_key` |  | The dataset's data, one row per period and facet values, with the data columns and their units |
| `facets` | `id` |  | The dataset's facets (the fields its rows are split by) |
| `frequencies` | `id` |  | The frequencies the dataset is published in |
| `data_columns` | `id` |  | The dataset's data columns with their units |
| `datasets` | `id` |  | EIA's top-level datasets |

`series_data` is read whole from the start period on each sync, 5,000 rows a request. Facet fields differ from dataset to dataset, so they are kept in the `facets` JSON column, and the data columns in `values`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
