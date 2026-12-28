# Inlet source: Tanda

Reads the worked shifts, rostered schedules, leave, users, locations and teams (departments) of a [Tanda](https://www.tanda.co/) organisation (also sold as Workforce.com) into a warehouse, through its API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Tanda's API documentation, in the shape it documents. This source has **not been run against a real Tanda account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tanda-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Tanda**, and fill in the form.

## Signing in

**Access token**: in Tanda, **Settings → API**, then make a token with the user, roster, timesheet, leave and department scopes. It is sent as a bearer token.

**Test source** reads the token's own user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access token | required | Kept in Studio's keystore. A Tanda API access token with the user, roster, timesheet, leave and department scopes: Settings → API in Tanda. Sent as a bearer token. |
| Start date | none | Read shifts, schedules and leave from this day (YYYY-MM-DD). Empty for 90 days back. |
| Days ahead | `60` | How many days of future schedules and leave to read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `shifts` | `id` | `date` | Worked shifts from timesheets, with breaks and approval |
| `schedules` | `id` |  | Rostered shifts, from the start date to the days ahead |
| `leave` | `id` |  | Leave requests, with type, hours and status |
| `users` | `id` |  | Every user, without wages |
| `locations` | `id` |  | The organisation's locations |
| `teams` | `id` |  | Teams (departments), with their staff and managers |

Shifts are read in 28-day windows from the start date or the last saved date, 14 days back. Schedules and leave are read in 28-day windows from the start date (90 days back when empty) to the days ahead, again each sync. Users, locations and teams are read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
