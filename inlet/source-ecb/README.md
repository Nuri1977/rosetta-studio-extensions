# Inlet source: ECB Data Portal

Reads statistical series of the [European Central Bank](https://data.ecb.europa.eu/) that you pick (euro foreign exchange rates, interest rates, inflation, money, banking and more), with every observation from a start period and each series' title, unit and dimensions, into a warehouse, through the [ECB Data Portal API](https://data.ecb.europa.eu/help/api/overview) (SDMX 2.1 web service).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ECB's API documentation, in the shape it documents. This source has **not been run against a real ECB account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ecb-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ECB Data Portal**, and fill in the form.

## Signing in

The ECB Data Portal is open and needs no account or key. List **Series** as dataflow/key, as the ECB Data Portal shows them: for example EXR/D.USD.EUR.SP00.A is the daily US dollar reference rate, and EXR/D.USD+GBP.EUR.SP00.A reads two currencies in one request.

**Test source** reads the latest observation of the first series.

## Settings

| Field | Default | Notes |
|---|---|---|
| Series | required | Series to read, as dataflow/key separated by commas, like EXR/D.USD.EUR.SP00.A (daily US dollar rate) or ICP/M.U2.N.000000.4.ANR (euro area inflation). A key can join values with + or leave a part empty to take every value. |
| From period | `2020-01-01` | Read observations from this period on, like 2020, 2024-01 or 2024-01-15. Empty reads the whole history. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `observations` | `series_key`, `period` |  | Each observation of each series: series key, period (as the ECB writes it, like 2025-01-15, 2025-01 or 2025-Q1), its first day, value, status and confidentiality |
| `series` | `series_key` |  | Each series read: its dimensions, title, unit, unit multiplier, decimals, how many observations were read and the first and last period |

Every stream is read whole from **From period** on, one request a series entry, on each sync, as the ECB revises past figures. A series entry whose key matches nothing makes the sync fail, so check new keys with Test source.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
