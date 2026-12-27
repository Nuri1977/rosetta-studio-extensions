# Inlet source: PeopleForce

Reads the employees, departments, positions, locations and leave requests of a [PeopleForce](https://peopleforce.io/) company into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from PeopleForce's API documentation, in the shape it documents. This source has **not been run against a real PeopleForce account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-peopleforce-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → PeopleForce**, and fill in the form.

## Signing in

**API key**: in PeopleForce, **Settings → API → New API key** (an admin can make one). It is sent in the `X-API-KEY` header.

**Test source** reads the departments. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A PeopleForce API key: Settings → API → New API key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `employees` | `id` |  | Every employee, with their position, department, location and manager (no birth dates or other personal details beyond name and work email) |
| `departments` | `id` |  | The departments |
| `positions` | `id` |  | The positions |
| `locations` | `id` |  | The locations |
| `leave_requests` | `id` |  | Leave requests, with their type, state and days |

The streams are read whole on each sync; pick full refresh with overwrite, or append with dedupe on the key.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
