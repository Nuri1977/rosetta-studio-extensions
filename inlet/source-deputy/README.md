# Inlet source: Deputy

Reads the employees, timesheets, rosters (shifts), leave, areas (operational units) and locations (companies) of a [Deputy](https://www.deputy.com/) install into a warehouse, through its resource API (v1).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Deputy's API documentation, in the shape it documents. This source has **not been run against a real Deputy account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-deputy-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Deputy**, and fill in the form.

## Signing in

**Deputy address**: the address you sign in at, such as `acme.au.deputy.com`.

**Permanent token**: a permanent access token for your install, made as Deputy's developer docs describe under **Permanent token**. It is sent as a bearer token.

**Test source** reads the token's own user (`/me`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Deputy address | required | Your Deputy address, such as acme.au.deputy.com (as in the browser after you sign in). |
| Permanent token | required | Kept in Studio's keystore. A permanent access token made for your install (Deputy's developer docs, Permanent token). Sent as a bearer token. |
| Start date | none | Read timesheets, rosters and leave changed since this day (YYYY-MM-DD). Empty for one year back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `employees` | `id` |  | Every employee, active or not |
| `timesheets` | `id` | `modified` | Worked shifts, with times, cost and approval |
| `rosters` | `id` | `modified` | Scheduled shifts, open and published |
| `leave` | `id` | `modified` | Leave requests, with their status |
| `operational_units` | `id` |  | Areas (operational units) people are rostered to |
| `companies` | `id` |  | Locations (companies) in the install |

Timesheets, rosters and leave are read oldest change first from the start date or the last saved one (a `Modified` search). Employees, areas and locations are read whole each sync. Shift start and end times are Unix times; dates and meal breaks are kept as Deputy writes them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
