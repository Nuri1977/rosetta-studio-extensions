# Inlet source: Doppler

Reads the projects, environments, configs, members, groups and activity log of a [Doppler](https://www.doppler.com) workplace into a warehouse, through its API (`https://api.doppler.com/v3`). It never reads secret values.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Doppler's API documentation, in the shape it documents. This source has **not been run against a real Doppler account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-doppler-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Doppler**, and fill in the form.

## Signing in

**API token**: a personal token (`dp.pt.`) or a service account token (`dp.sa.`) with read access, from **Settings → API Tokens** or **Service Accounts**. A service token (`dp.st.`) only sees one config, so it is not enough for the lists here.

**Test source** reads the workplace. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A personal token (dp.pt.) or a service account token (dp.sa.) with read access: Doppler → Settings → API Tokens or Service Accounts. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Projects |
| `environments` | `project`, `id` |  | Environments of every project |
| `configs` | `project`, `name` |  | Configs of every project, with lock and last fetch time |
| `workplace_users` | `id` |  | Workplace members and their access |
| `groups` | `slug` |  | Groups and their default project role |
| `activity_logs` | `id` | `created_at` | The workplace activity log |

Lists are read page by page with `page` and `per_page`. The activity log comes newest first and has no date filter, so each sync reads it again and keeps only entries from the saved time on; the others are full refreshes. Secret names and values are never read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
