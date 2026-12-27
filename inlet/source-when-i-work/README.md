# Inlet source: When I Work

Reads the shifts, clocked times, time-off requests, users, schedules (locations), positions and job sites of a [When I Work](https://wheniwork.com/) account into a warehouse, through its API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from When I Work's API documentation, in the shape it documents. This source has **not been run against a real When I Work account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-when-i-work-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → When I Work**, and fill in the form.

## Signing in

**API token**: the `W-Token` that When I Work's login API gives for your developer key and account (see its API docs, Authentication). It is sent in the `W-Token` header.

**Test source** lists the account's schedules. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A When I Work API token (the W-Token you get from its login API with your developer key). Sent in the W-Token header. |
| Start date | none | Read shifts, times and requests from this day (YYYY-MM-DD). Empty for 90 days back. |
| Days ahead | `60` | How many days of future shifts and requests to read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `shifts` | `id` |  | Scheduled shifts, open and unpublished ones too, from the start date to the days ahead |
| `times` | `id` | `start_time` | Clocked times (timesheet entries), with length and approval |
| `requests` | `id` |  | Time-off requests, with their status and hours |
| `users` | `id` |  | Every user, deleted ones too |
| `locations` | `id` |  | Schedules (When I Work calls them locations in its API) |
| `positions` | `id` |  | Positions people work |
| `sites` | `id` |  | Job sites |

Shifts and requests are read in 31-day windows from the start date (90 days back when empty) to the days ahead, again each sync, so changed and deleted shifts show up. Times are read from the last saved start, seven days back. The rest is read whole each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
