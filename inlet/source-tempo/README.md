# Inlet source: Tempo

Reads the worklogs, teams and accounts of [Tempo](https://www.tempo.io) Timesheets for Jira Cloud into a warehouse, through the Tempo REST API 4 (`https://api.tempo.io/4`), with an API token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Tempo's API documentation, in the shape it documents. This source has **not been run against a real Tempo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tempo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Tempo**, and fill in the form.

## Signing in

1. **API token**: in Jira, **Apps → Tempo → Settings → API Integration**, create a token that can view worklogs, teams and accounts. It is sent as `Authorization: Bearer <token>`.
2. **Region**: `eu` for instances hosted in Europe (`api.eu.tempo.io`).
3. **Start date**: the first sync reads worklogs updated from this day on, or all of them.

**Test source** lists one team (`GET /4/teams`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In Jira, Apps → Tempo → Settings → API Integration: create a token with view access to worklogs, teams and accounts. |
| Region | `global` | Where the Tempo instance is hosted: global (api.tempo.io) or eu (api.eu.tempo.io). |
| Start date | none | Read worklogs updated on or after this day (YYYY-MM-DD). Empty reads everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `worklogs` | `tempo_worklog_id` | `updated_at` | Every worklog: issue id, author account id, time spent and billable seconds, start, description and work attributes (Tempo 4 gives ids, not issue keys or names) |
| `teams` | `id` |  | Every team, with its lead and program |
| `accounts` | `id` |  | Every Tempo account, with its customer, category and lead |

Worklogs are asked for from the day of the saved `updated_at` (`updatedFrom`), so a later sync reads that day again and what changed since; deleted worklogs are not seen. Pages come 1,000 records at a time, following `metadata.next`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
