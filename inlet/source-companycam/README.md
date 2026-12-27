# Inlet source: CompanyCam

Reads the projects (job sites), photo records, users and tags of a [CompanyCam](https://companycam.com/) company into a warehouse, through its REST API (v2).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CompanyCam's API documentation, in the shape it documents. This source has **not been run against a real CompanyCam account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-companycam-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CompanyCam**, and fill in the form.

## Signing in

**Access token**: an admin makes one in CompanyCam's developer portal (**Access Tokens → Create token**). It is sent as a bearer token.

**Test source** reads the company. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access token | required | Kept in Studio's keystore. A CompanyCam access token: Settings → Access Tokens (developer portal) → Create token, made by an admin. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Projects with their address and coordinates |
| `photos` | `id` |  | Photo records (links to the images, not the images themselves), with their project and where they were taken |
| `users` | `id` |  | Users and their role |
| `tags` | `id` |  | Tags |

Every stream is read whole on each sync (50 records a page), so pick full refresh with overwrite. Times that CompanyCam gives in Unix seconds are written as timestamps.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
