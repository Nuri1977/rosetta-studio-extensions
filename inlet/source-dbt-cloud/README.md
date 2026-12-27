# Inlet source: dbt Cloud

Reads the projects, environments, jobs, runs and users of a [dbt Cloud](https://www.getdbt.com/product/dbt-cloud) account into a warehouse, through its Administrative API. It is useful for watching job runs, their status and how long they take.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from dbt Cloud's API documentation, in the shape it documents. This source has **not been run against a real dbt Cloud account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-dbt-cloud-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → dbt Cloud**, and fill in the form.

## Signing in

**Access URL**: your account's access URL from **Account settings**, such as `https://cloud.getdbt.com`, `https://emea.dbt.com` or a cell address like `https://ab123.us1.dbt.com`.

**Account ID**: the number after `/accounts/` in the address of any dbt Cloud page.

**API token**: a service token with **Read-only** (or Job Admin) access, or a personal access token. It is sent as `Authorization: Token …`.

**Test source** names the account. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access URL | `https://cloud.getdbt.com` | Your account's access URL, from Account settings, such as https://cloud.getdbt.com, https://emea.dbt.com or https://ab123.us1.dbt.com. |
| Account ID | required | The number after /accounts/ in the address of any dbt Cloud page. |
| API token | required | Kept in Studio's keystore. A service token with Read-only or Job Admin access, or a personal access token, from Account settings. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Every project in the account |
| `environments` | `id` |  | Development and deployment environments, from the v3 API |
| `jobs` | `id` |  | Every job, with its steps, triggers and schedule as JSON |
| `runs` | `id` |  | Every run, with its status, git commit and durations |
| `users` | `id` |  | People in the account, with their licences as JSON |

Every stream is read whole on each sync, oldest first; runs are paged by ID so a run that starts during the read is not read twice.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
