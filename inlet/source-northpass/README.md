# Inlet source: Northpass

Reads the people, courses, groups and learning paths of a [Northpass](https://www.northpass.com/) academy into a warehouse, through its API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Northpass's API documentation, in the shape it documents. This source has **not been run against a real Northpass account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-northpass-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Northpass**, and fill in the form.

## Signing in

**API key**: in Northpass, **Admin → Apps → API Access**. It is sent in the `X-Api-Key` header.

**Test source** reads one course. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Northpass API key: Admin → Apps → API Access. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `people` | `id` |  | Every learner, manager and admin, with their school and the ids of their groups |
| `courses` | `id` |  | Every course, with its status and counts |
| `groups` | `id` |  | The groups of the academy |
| `learning_paths` | `id` |  | The learning paths of the academy |

The streams are read whole on each sync (the list endpoints have no documented filter on the time a record changed); pick full refresh with overwrite, or append with dedupe on `id`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
