# Inlet source: Transifex

Reads the organizations, projects, resources and translation progress (one row a resource and language, with string and word counts) of a [Transifex](https://www.transifex.com) account into a warehouse, through the Transifex API v3 (`https://rest.api.transifex.com`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Transifex's API documentation, in the shape it documents. This source has **not been run against a real Transifex account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-transifex-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Transifex**, and fill in the form.

## Signing in

**API token**: in Transifex, **User settings → API token → Generate a token**. It is sent as `Authorization: Bearer …`, and the source sees the organizations and projects your user can see.

**Test source** lists your organizations. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In Transifex, User settings → API token → Generate a token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `id` |  | The organizations your user belongs to |
| `projects` | `id` |  | Each organization's projects |
| `resources` | `id` |  | Each project's resources (source files), with string and word counts |
| `resource_language_stats` | `id` |  | Translation, review and proofreading progress for each resource and language |

The API has no filter for what changed, so every stream is read whole on each sync, which keeps the progress numbers current. Lists come 150 a page and are paged by their next links.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
