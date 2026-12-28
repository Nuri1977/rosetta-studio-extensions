# Inlet source: data.gov.sg

Reads open data from [data.gov.sg](https://guide.data.gov.sg/developer-guide/api-overview), Singapore's government open data portal, into a warehouse: the catalog of every dataset and collection with its agency, format, coverage and last update, and the rows of the datasets you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from data.gov.sg's API documentation, in the shape it documents. This source has **not been run against a real data.gov.sg account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-data-gov-sg-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → data.gov.sg**, and fill in the form.

## Signing in

Nothing is needed: the APIs are public. An API key from the data.gov.sg developer portal is optional and raises the request limit.

**Test source** asks for the first page of the catalog.

## Settings

| Field | Default | Notes |
|---|---|---|
| Datasets | none | Dataset ids, separated by commas, such as d_8b84c4ee58e3cfc0ece0d773c8ca6abc (from the dataset's address), to read the rows of. Empty leaves the dataset_rows stream out. |
| API key | none | Kept in Studio's keystore. Optional. A key from the data.gov.sg developer portal raises the request limit. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `datasets` | `dataset_id` |  | One row per dataset: id, name, status, format, agency, created and last updated times, and coverage start and end |
| `collections` | `collection_id` |  | One row per collection: id, name, description, update frequency, sources, agency, times and the ids of its datasets |
| `dataset_rows` | `dataset_id`, `row_id` |  | One row per row of the chosen datasets: dataset id, row number and the whole row as JSON (only for the datasets you list) |

Every stream is read whole on each sync. The catalog is read page by page until its last page, and dataset rows 1,000 a request. data.gov.sg sends dataset values as text; read them from the data column with your own types.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
