# Inlet source: Honeycomb

Reads the datasets, columns, boards, triggers and markers of a [Honeycomb](https://www.honeycomb.io) environment into a warehouse, through the Honeycomb API (`api.honeycomb.io/1`, or `api.eu1.honeycomb.io/1`). It reads the environment's setup and markers, not the events themselves.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Honeycomb's API documentation, in the shape it documents. This source has **not been run against a real Honeycomb account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-honeycomb-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Honeycomb**, and fill in the form.

## Signing in

**Configuration API key**: in Honeycomb, **Environment settings → API Keys → Create Configuration API Key**. Give it read access to datasets, columns, boards, triggers and markers. A key reads one environment.

**Region**: US for `ui.honeycomb.io`, EU for `ui.eu1.honeycomb.io`.

**Test source** reads the key's environment. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Configuration API key | required | Kept in Studio's keystore. In Honeycomb, Environment settings → API Keys → Create Configuration API Key, with read access to datasets, columns, boards, triggers and markers. |
| Region | `US` | US for ui.honeycomb.io, EU for ui.eu1.honeycomb.io. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `datasets` | `slug` |  | Datasets, with column counts and last write time |
| `columns` | `id` |  | Columns of every dataset |
| `boards` | `id` |  | Boards (panels kept as JSON) |
| `triggers` | `id` |  | Triggers of every dataset, with threshold and recipients |
| `markers` | `id` |  | Markers of every dataset (deploys and other events) |

The API's lists are not paged and have no changed-since filter, so every stream is read whole on each sync. Keys of the per-dataset streams include `dataset`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
