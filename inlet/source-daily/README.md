# Inlet source: Daily

Reads the rooms, recordings, meetings and meeting participants of a [Daily](https://www.daily.co) video domain into a warehouse, through Daily's REST API. Meetings come from Daily's meeting analytics, one row per meeting session.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Daily's API documentation, in the shape it documents. This source has **not been run against a real Daily account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-daily-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Daily**, and fill in the form.

## Signing in

**API key**: your domain's API key, from the **Developers** page of the Daily dashboard. It is sent as a bearer token.

**Test source** names the domain. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your domain's API key, from the Developers page of the Daily dashboard. |
| Start date | none | Read meetings that started on or after this date on the first sync, such as 2026-12-01. Leave empty for every meeting Daily keeps. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `rooms` | `id` |  | Every room, with its settings as JSON |
| `recordings` | `id` |  | Every cloud recording, with its length in seconds |
| `meetings` | `id` | `start_time` | One row per meeting session, from the start date on |
| `meeting_participants` | `meeting_id`, `participant_id` | `meeting_start_time` | One row per participant of each meeting, keyed by meeting and participant |

Rooms and recordings are read whole on each sync. Meetings and their participants are read again from the newest meeting start seen, so a meeting is read again until a newer one starts.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
