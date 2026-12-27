# Inlet source: InfluxDB

Reads the organizations, buckets, tasks, task runs, dashboards and labels of an [InfluxDB](https://www.influxdata.com) 2 instance, or of InfluxDB Cloud (TSM), into a warehouse, through the InfluxDB v2 API (`/api/v2`). It reads what the instance holds about itself, not the time series in the buckets.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from InfluxDB's API documentation, in the shape it documents. This source has **not been run against a real InfluxDB account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-influxdb-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → InfluxDB**, and fill in the form.

## Signing in

**InfluxDB address**: the address of your instance, such as `http://influx.example.com:8086`, or your InfluxDB Cloud region URL, such as `https://us-east-1-1.aws.cloud2.influxdata.com`.

**API token**: in the InfluxDB UI, **Load Data** → **API Tokens** → **Generate API Token**. A custom token with read access to buckets, tasks, dashboards, labels and orgs is enough. It is sent as `Authorization: Token …` and kept in Studio's keystore.

**Organization**: an organization name to read buckets, tasks and dashboards of; leave empty for every organization the token can see.

**Start date**: how far back the first sync reads task runs.

**Test source** lists one organization.

## Settings

| Field | Default | Notes |
|---|---|---|
| InfluxDB address | required | The address of your InfluxDB 2 instance, such as http://influx.example.com:8086, or your InfluxDB Cloud region URL. |
| API token | required | Kept in Studio's keystore. An API token with read access to the organization's buckets, tasks, dashboards and labels. |
| Organization | none | The organization name to read buckets, tasks and dashboards of. Leave empty for every organization the token can see. |
| Start date | none | How far back to read task runs on the first sync, such as 2026-01-01. Leave empty for every run InfluxDB keeps. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `id` |  | Organizations the token can see |
| `buckets` | `id` |  | Buckets, with their retention in seconds |
| `tasks` | `id` |  | Tasks, with their Flux script, schedule and last run status |
| `task_runs` | `id` | `scheduled_for` | Runs of each task; each sync reads runs scheduled after the last one read |
| `dashboards` | `id` |  | Dashboards, with how many cells they have |
| `labels` | `id` |  | Labels |

InfluxDB keeps task runs only for a while, so the first sync reads the runs it still has. The time series data in buckets is not read; query it with Flux or SQL instead.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
