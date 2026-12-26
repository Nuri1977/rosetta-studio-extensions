# Inlet source: TimeCamp

Reads the time entries, tasks (projects and tasks) and users of a [TimeCamp](https://www.timecamp.com) account into a warehouse, through TimeCamp's REST API (`https://app.timecamp.com/third_party/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from TimeCamp's API documentation, in the shape it documents. This source has **not been run against a real TimeCamp account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-timecamp-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → TimeCamp**, and fill in the form.

## Signing in

1. **API token**: in TimeCamp, your profile → **Settings**, copy the API token at the bottom of the page. It is sent as a bearer token and reads what your user can see.

**Test source** reads your user (`GET /user`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. Your TimeCamp API token: in TimeCamp, your profile → Settings, copy the API token at the bottom of the page. It reads what your user can see. |
| Start date | none | Read time entries from this day (YYYY-MM-DD). Empty for the last year. |
| Days read again | `7` | Each sync reads this many days before the last entry read again, for entries changed after the fact. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `entries` | `id` | `date` | Time entries by day; duration in seconds; the task's name in `task_name` |
| `tasks` | `task_id` |  | Projects and tasks (level 1 is a project); the answer is keyed by task, so a small hook lists it |
| `users` | `user_id` |  |  |

Time entries are read in 30-day windows from the start date (or the last year), then from the last day read, less the days read again (7 by default). Tasks and users are read whole on each sync. Times of day, and the times the API gives for changes, are kept as text as the API writes them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
