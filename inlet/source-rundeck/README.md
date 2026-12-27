# Inlet source: Rundeck

Reads the projects, jobs and executions of a [Rundeck](https://www.rundeck.com) server into a warehouse, through its API (`<your Rundeck>/api/<version>`). It works with Rundeck Community and Runbook Automation.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Rundeck's API documentation, in the shape it documents. This source has **not been run against a real Rundeck account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-rundeck-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Rundeck**, and fill in the form.

## Signing in

**Rundeck address**: the address you open Rundeck at (with or without `/api/<version>`).

**API token**: your user menu → **Profile → User API Tokens → +**. It is sent as `X-Rundeck-Auth-Token`; a token of a user who can read the projects is enough.

**API version**: 41 works with Rundeck 4.x and 5.x.

**Test source** reads the project list. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Rundeck address | required | The address you open Rundeck at, such as https://rundeck.example.com. |
| API token | required | Kept in Studio's keystore. Your user menu → Profile → User API Tokens → +. A token of a user who can read the projects is enough. |
| API version | `41` | The Rundeck API version to call. 41 works with Rundeck 4.x and 5.x. |
| Start date | none | Only read executions that ended on or after this day. Leave empty for all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `name` |  | Projects |
| `jobs` | `id` |  | Job definitions of every project, without their steps |
| `executions` | `id` | `date_ended` | Executions of every project, with job, user, status and node results |

Executions are read project by project, 500 at a time with `max` and `offset`, and after the first sync only those that ended since the last one (`begin`). Running executions are read on the first sync and again once they end. Projects and jobs are full refreshes; job steps, options and log output are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
