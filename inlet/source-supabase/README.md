# Inlet source: Supabase

Reads the organizations, projects, Edge Functions and storage buckets of a [Supabase](https://supabase.com) account into a warehouse, through the Management API (`https://api.supabase.com/v1`), with a personal access token. To load the data in a project's own Postgres database, use a PostgreSQL source instead.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Supabase's API documentation, in the shape it documents. This source has **not been run against a real Supabase account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-supabase-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Supabase**, and fill in the form.

## Signing in

1. **Personal access token**: in the Supabase dashboard, **Account → Access Tokens**, generate a token (it starts with `sbp_`). It is sent as `Authorization: Bearer <token>`.

**Test source** lists the organizations (`GET /v1/organizations`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Personal access token | required | Kept in Studio's keystore. In the Supabase dashboard, Account → Access Tokens: generate a token (it starts with sbp_). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `id` |  | The organizations the token's user belongs to |
| `projects` | `id` |  | Every project, with its region, status and database host and version |
| `functions` | `project_ref`, `id` |  | The Edge Functions of each project, keyed by project ref and function ID |
| `storage_buckets` | `project_ref`, `id` |  | The storage buckets of each running project |

Storage buckets are read only for projects whose status is ACTIVE_HEALTHY, as a paused project does not answer. Every stream is read whole on each sync. No keys or secrets are read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
