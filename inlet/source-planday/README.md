# Inlet source: Planday

Reads the employees, departments, employee groups, positions, shifts and punch clock records of a [Planday](https://www.planday.com/) portal into a warehouse, through its Open API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Planday's API documentation, in the shape it documents. This source has **not been run against a real Planday account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-planday-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Planday**, and fill in the form.

## Signing in

**App ID and token**: an admin makes an API app in Planday (**Settings**, **Integrations**, **API access**), gives it the HR, scheduling and punch clock read scopes, and authorizes it. Planday then shows the App ID (client ID) and a token (a refresh token). Inlet swaps the token at `id.planday.com` for short access tokens and sends the App ID in the `X-ClientId` header.

**Test source** reads the first employee. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| App ID (client ID) | required | The App ID of the API app made in Planday (Settings, API access). |
| Token | required | Kept in Studio's keystore. The token Planday shows when an admin authorizes the app (a refresh token). Planday turns it into short access tokens. |
| Start date | none | Read shifts and punch clock records from this day (YYYY-MM-DD). Empty for 90 days back; shifts up to 90 days ahead are read too. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `employees` | `id` |  | Every active employee |
| `departments` | `id` |  | Every department |
| `employee_groups` | `id` |  | Every employee group |
| `positions` | `id` |  | Every position |
| `shifts` | `id` |  | Shifts from the start date to 90 days ahead |
| `punch_clock` | `id` |  | Punch clock records from the start date |

Shifts and punch clock records are read in 31-day windows from the start date (90 days back when empty) to 90 days ahead, whole each sync, since Planday has no changed-since filter for them. Everything else is read whole each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
