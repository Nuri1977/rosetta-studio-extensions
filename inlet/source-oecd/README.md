# Inlet source: OECD Data Explorer

Reads the observations of the [OECD](https://www.oecd.org/) datasets you pick (national accounts, prices, labour, trade, health and more), each with its dimensions, unit and status, the labels of the codes they use and the list of every OECD dataflow, into a warehouse, through the [OECD Data Explorer](https://data-explorer.oecd.org/) SDMX API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OECD's API documentation, in the shape it documents. This source has **not been run against a real OECD account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-oecd-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OECD Data Explorer**, and fill in the form.

## Signing in

The OECD API needs no account or key. In the OECD Data Explorer, pick a table, open **Developer API** and copy the part of the data query after /data/ (agency,dataflow,version/key) into **Data queries**; put several queries apart with spaces or semicolons. The OECD limits how many downloads one address makes an hour, so keep the number of queries small.

**Test source** reads the last observation of the first query.

## Settings

| Field | Default | Notes |
|---|---|---|
| Data queries | required | One or more data queries separated by spaces or semicolons, each written agency,dataflow,version/key as in the Developer API box of the OECD Data Explorer, like OECD.SDD.TPS,DSD_PRICES@DF_PRICES_ALL,1.0/USA.M.N.CPI.PA._T.N.GY. A key can join codes with + or leave a part empty to take every code. |
| From period | `2020` | Read observations from this period on, like 2020, 2024-Q1 or 2024-01. Empty reads the whole history. |
| Read the list of dataflows | `true` | Read the list of every OECD dataflow (about 1,500 rows) on each sync. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `observations` | `dataflow`, `series_key`, `period` |  | One row per observation: the dataflow, the series key (its codes other than time), the period and its first day, the value, every dimension by ID, unit, multiplier and status |
| `codes` | `dataflow`, `dimension`, `code` |  | Each code of each dimension in the answers, with its label and the dimension's name |
| `dataflows` | `agency_id`, `id`, `version` |  | Every OECD dataflow: agency, ID, version, name, description and the agency,dataflow,version text to start a query with |

Every stream is read whole on each sync, one request a query, from the period you set. A query that matches no data stops the sync with the OECD's answer.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
