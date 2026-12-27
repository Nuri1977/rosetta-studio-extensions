# Inlet source: ServiceM8

Reads the jobs, clients and job activities (bookings and recorded time) of a [ServiceM8](https://www.servicem8.com/) account into a warehouse, through its REST API 1.0.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ServiceM8's API documentation, in the shape it documents. This source has **not been run against a real ServiceM8 account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-servicem8-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ServiceM8**, and fill in the form.

## Signing in

**API key**: in ServiceM8, **Settings → API Keys**. It is sent in the `X-API-Key` header.

**Start date** limits the first read.

**Test source** reads one client. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A ServiceM8 API key: Settings → API Keys. |
| Start date | `2010-01-01` | Records changed from this day on (YYYY-MM-DD) on the first sync. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `jobs` | `uuid` |  | Every job, with its status, client, amounts and dates |
| `clients` | `uuid` |  | Clients (companies and individuals) |
| `job_activities` | `uuid` |  | Scheduled bookings and recorded time on jobs |

Each stream asks only for records whose `edit_date` is after the last saved one (less a day) with `$filter`, and pages with the `x-next-cursor` header; dedupe on `uuid`. ServiceM8 writes times in the account's own time zone without an offset, so they are stored as written. Deleted records come back with `active` false.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
