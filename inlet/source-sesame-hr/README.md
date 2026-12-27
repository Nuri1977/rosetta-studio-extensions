# Inlet source: Sesame HR

Reads the employees, departments, offices and work entries (clock-ins and clock-outs) of a [Sesame HR](https://www.sesamehr.com/) company into a warehouse, through its public API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Sesame HR's API documentation, in the shape it documents. This source has **not been run against a real Sesame HR account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sesame-hr-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Sesame HR**, and fill in the form.

## Signing in

**API token**: in Sesame, open **Settings**, then **Integrations**, then **API**, and make a token. It is sent as a bearer token to `api-<region>.sesametime.com`; type the region Sesame shows (such as `eu1`).

**Test source** reads the first employee. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A token made in Sesame (Settings, Integrations, API). Sent as a bearer token. |
| Region | `eu1` | The region in your API address, such as eu1 for api-eu1.sesametime.com (Sesame shows it next to the token). |
| Start date | none | Read work entries from this day (YYYY-MM-DD). Empty for 90 days back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `employees` | `id` |  | Every employee, with their status |
| `departments` | `id` |  | Every department |
| `offices` | `id` |  | Every office, with its clock-in area |
| `work_entries` | `id` |  | Clock-ins and clock-outs from the start date |

Work entries are read in 31-day windows from the start date (90 days back when empty) to today, whole each sync, so an entry closed later is picked up. Everything else is read whole each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
