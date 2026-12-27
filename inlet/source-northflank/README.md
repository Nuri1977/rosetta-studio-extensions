# Inlet source: Northflank

Reads the projects, services, jobs and addons of a [Northflank](https://northflank.com) team or account into a warehouse, through the Northflank API (`api.northflank.com/v1`). It reads what runs where and its build and deployment state, not logs or secrets.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Northflank's API documentation, in the shape it documents. This source has **not been run against a real Northflank account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-northflank-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Northflank**, and fill in the form.

## Signing in

**API token**: in Northflank, open **Team settings** (or **Account settings** for a personal account) → **API** → **Tokens**, and create a token with a role that can read projects, services, jobs and addons. A read-only role is enough.

**Test source** lists one project. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In Northflank, Team (or Account) settings → API → Tokens → Create API token, with a role that can read projects, services, jobs and addons. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Projects |
| `services` | `project_id`, `id` |  | Services of every project, with build and deployment state |
| `jobs` | `project_id`, `id` |  | Jobs of every project |
| `addons` | `project_id`, `id` |  | Addons (managed databases and caches) of every project, with type and version |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
