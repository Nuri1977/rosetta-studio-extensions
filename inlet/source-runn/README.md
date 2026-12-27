# Inlet source: Runn

Reads the people, projects, assignments, clients and roles of a [Runn](https://www.runn.io/) resource-planning account into a warehouse, through its REST API (v1).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Runn's API documentation, in the shape it documents. This source has **not been run against a real Runn account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-runn-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Runn**, and fill in the form.

## Signing in

**API token**: in Runn, **Settings → API → Create token**. A read-only token is enough; it is sent as a bearer token, with the API version header `accept-version: 1.0.0`.

**Test source** lists one client. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Runn API token: Settings → API → Create token. A read-only token is enough. |
| Start date | none | Read people, projects and assignments changed on or after this day (YYYY-MM-DD). Empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `people` | `id` | `updated_at` | People, with their team and tags |
| `projects` | `id` | `updated_at` | Projects, with their client, pricing model and budget |
| `assignments` | `id` | `updated_at` | Assignments of people to projects, with dates and minutes per day |
| `clients` | `id` |  | Clients |
| `roles` | `id` |  | Roles, with their cost and rate |

People, projects and assignments are read again from an hour before the last change seen (the API's modifiedAfter filter).

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
