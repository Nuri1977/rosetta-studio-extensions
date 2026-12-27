# Inlet source: Housecall Pro

Reads the customers, jobs, estimates and employees of a [Housecall Pro](https://www.housecallpro.com/) company into a warehouse, through its public REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Housecall Pro's API documentation, in the shape it documents. This source has **not been run against a real Housecall Pro account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-housecall-pro-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Housecall Pro**, and fill in the form.

## Signing in

**API key**: in Housecall Pro, **App Store → API → Generate API key**; the API is part of some plans only. It is sent as `Authorization: Token …`.

**Test source** lists one customer. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Housecall Pro API key: App Store → API → Generate API key (on plans that include the API). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `customers` | `id` |  | Customers, with their addresses and tags |
| `jobs` | `id` |  | Jobs, with their schedule, status and totals in cents |
| `estimates` | `id` |  | Estimates, with their options |
| `employees` | `id` |  | Employees and their roles |

Every stream is read whole on each sync (100 records a page), so pick full refresh with overwrite. Money amounts are kept in cents, as the API gives them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
