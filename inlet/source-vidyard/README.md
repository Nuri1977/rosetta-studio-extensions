# Inlet source: Vidyard

Reads the videos and players of a [Vidyard](https://www.vidyard.com/) account into a warehouse, through its Dashboard API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Vidyard's API documentation, in the shape it documents. This source has **not been run against a real Vidyard account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-vidyard-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Vidyard**, and fill in the form.

## Signing in

**API token**: a Dashboard API token for the organization (Vidyard **Admin**, **API Tokens**, or from Vidyard support where the plan has no such page). It is sent as the `auth_token` query parameter, as the API asks.

**Test source** reads one player. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Dashboard API token from Vidyard (Admin, Organization, API Tokens, or from Vidyard support). Sent as the auth_token query parameter. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `videos` | `id` |  | Videos with name, description, notes, processing status and times |
| `players` | `id` |  | Players with their names and times |

Both streams are read whole each sync. View analytics are not read yet: they come from Vidyard's separate analytics exports.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
