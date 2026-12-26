# Inlet source: Harvest Forecast

Reads the team schedule of a [Harvest Forecast](https://www.getharvest.com/forecast) account (projects, people, clients, milestones, placeholders and the assignments that put people on projects) into a warehouse, through the Forecast API (`https://api.forecastapp.com`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Harvest Forecast's API documentation, in the shape it documents. This source has **not been run against a real Harvest Forecast account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-harvest-forecast-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Harvest Forecast**, and fill in the form.

## Signing in

1. **Personal access token**: at **id.getharvest.com/developers**, create a personal access token. It is sent as a bearer token.
2. **Forecast account ID**: listed on the same page next to your Forecast account. It goes in the `Forecast-Account-ID` header.

**Test source** reads who the token belongs to. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Personal access token | required | Kept in Studio's keystore. At id.getharvest.com/developers, create a personal access token. |
| Forecast account ID | required | On the same developers page, the ID listed for your Forecast account (not the Harvest one). |
| Assignments from | none | The first day of assignments to read, as YYYY-MM-DD. Empty means one year back. |
| Days ahead | `365` | How far into the future assignments are read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Every project, archived ones included |
| `people` | `id` |  | Team members, with roles and weekly capacity (seconds) |
| `clients` | `id` |  | Clients |
| `milestones` | `id` |  | Project milestones |
| `placeholders` | `id` |  | Placeholders for roles not yet filled |
| `assignments` | `id` |  | Who is scheduled on what, read in 90-day windows from the start day to the days ahead; allocation in seconds a day |

Forecast's API is the one Harvest's own apps use; Harvest has not published reference documentation for it, so field names follow what those clients read. Every stream is read whole on each sync; an assignment that crosses a window edge is read twice and kept once by its key.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
