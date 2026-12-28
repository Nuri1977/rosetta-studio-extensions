# Inlet source: RotaCloud

Reads the shifts, attendance (clock-ins), leave, users, locations and roles of a [RotaCloud](https://rotacloud.com/) account into a warehouse, through its API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from RotaCloud's API documentation, in the shape it documents. This source has **not been run against a real RotaCloud account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-rotacloud-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → RotaCloud**, and fill in the form.

## Signing in

**API key**: in RotaCloud, **Settings → API** (administrators only), then make a key. It is sent as a bearer token.

**Test source** reads the first user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A RotaCloud API key: Settings → API in RotaCloud (administrators). Sent as a bearer token. |
| Start date | none | Read shifts, attendance and leave from this day (YYYY-MM-DD). Empty for 90 days back. |
| Days ahead | `60` | How many days of future shifts and leave to read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `shifts` | `id` |  | Rota shifts, open and deleted ones too, from the start date to the days ahead |
| `attendance` | `id` | `in_time` | Clock-in and clock-out records, with hours and approval |
| `leave` | `id` |  | Leave requests, with their status |
| `users` | `id` |  | Every user, deleted ones too, without pay |
| `locations` | `id` |  | Locations |
| `roles` | `id` |  | Roles people are rostered as |

Shifts and leave are read in 31-day windows from the start date (90 days back when empty) to the days ahead, again each sync. Attendance is read from the last saved clock-in, seven days back. The rest is read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
