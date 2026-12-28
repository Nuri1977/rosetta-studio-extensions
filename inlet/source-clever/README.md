# Inlet source: Clever

Reads the districts, schools, users, sections, courses and terms that a [Clever](https://clever.com/) district shares with an app into a warehouse, through its API v3.0.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Clever's API documentation, in the shape it documents. This source has **not been run against a real Clever account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-clever-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Clever**, and fill in the form.

## Signing in

**District token**: a district bearer token from a Secure Sync app, on the district's page in the Clever dashboard. It is sent as a bearer token. Paging needs a district token; a user token from sign-in is not enough.

**Test source** reads the district. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| District token | required | Kept in Studio's keystore. A Clever district bearer token (Secure Sync), from the app's district page in the Clever dashboard. |
| Page size | `1000` | Records per page (limit, at most 10000). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `districts` | `id` |  | The district the token belongs to |
| `schools` | `id` |  | Its schools |
| `users` | `id` |  | Students, teachers, staff and contacts, with their roles |
| `sections` | `id` |  | Sections (classes), with their teachers and students |
| `courses` | `id` |  | Courses |
| `terms` | `id` |  | Terms, with start and end dates |

Pages are read in id order with `starting_after`. The streams are read whole on each sync; pick full refresh with overwrite, or append with dedupe on `id`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
