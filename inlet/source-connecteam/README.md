# Inlet source: Connecteam

Reads the users, schedulers, shifts, time clocks, clocked time (time activities) and jobs of a [Connecteam](https://connecteam.com/) account into a warehouse, through its public API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Connecteam's API documentation, in the shape it documents. This source has **not been run against a real Connecteam account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-connecteam-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Connecteam**, and fill in the form.

## Signing in

**API key**: in Connecteam, **Settings → API keys** (owners and admins; the plan must include API access). It is sent in the `X-API-KEY` header.

**Test source** reads the first user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Connecteam API key: Settings → API keys (owners and admins, on plans with API access). Sent in the X-API-KEY header. |
| Start date | none | Read shifts and clocked time from this day (YYYY-MM-DD). Empty for 90 days back. |
| Days ahead | `60` | How many days of future shifts to read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `user_id` |  | Every user, archived ones too |
| `schedulers` | `scheduler_id` |  | Job schedulers (schedules) |
| `shifts` | `id` |  | Shifts in each scheduler, from the start date to the days ahead |
| `time_clocks` | `id` |  | Time clocks |
| `time_activities` | `id` |  | Clocked shifts (time activities) in each time clock, per user |
| `jobs` | `job_id` |  | Jobs shifts and clocked time are booked to |

Shifts and time activities are read from the start date (90 days back when empty) again each sync, so changes show up; the rest is read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
