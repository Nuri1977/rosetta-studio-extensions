# Inlet source: Socrata (SODA)

Reads one dataset from a [Socrata](https://dev.socrata.com/) open data portal into a warehouse. Many cities, states and agencies publish their open data on Socrata portals (data.cityofchicago.org, data.ny.gov and others). The source reads the dataset's rows with the SODA API, its metadata, and the list of datasets on the portal.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Socrata's API documentation, in the shape it documents. This source has **not been run against a real Socrata account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-socrata-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Socrata (SODA)**, and fill in the form.

## Signing in

Nothing for public datasets. An **app token** is optional: make one in the portal's developer settings to raise the request limit.

**Test source** reads the dataset's metadata, so a wrong domain or id shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Portal domain | required | The portal's address, such as data.cityofchicago.org. |
| Dataset id | required | The dataset's four-by-four id from its address, such as ydr8-5enu. |
| App token | none | Kept in Studio's keystore. Optional. A free app token from the portal's developer settings raises the request limit. |
| Start date | none | Optional. The first day of row changes to read. Empty reads every row. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `rows` | `row_id` | `updated_at` | One row per dataset row: its row id, created and changed times, version, and the whole row as JSON in data |
| `dataset` | `id` |  | One row with the dataset's name, description, category, times and counts, and its column list |
| `catalog` | `id` |  | One row per dataset, map or view on the portal, with its times, counts, category and tags |

The rows stream asks the portal for rows changed on or after the saved time, in the order they changed, so the last row of a sync is read again on the next one. Rows the portal deletes stay in the warehouse. The dataset's own columns are kept together in data; pick them out in a dbt model.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
