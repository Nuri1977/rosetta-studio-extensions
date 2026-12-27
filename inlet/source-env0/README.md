# Inlet source: env0

Reads the organizations, projects, environments and templates of an [env0](https://www.env0.com/) infrastructure-as-code account into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from env0's API documentation, in the shape it documents. This source has **not been run against a real env0 account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-env0-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → env0**, and fill in the form.

## Signing in

**API key ID and secret**: in env0, **Organization settings → API Keys**, then add a key (the Viewer role is enough). Both are sent as HTTP basic auth.

**Test source** counts the organizations the key can see. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key ID | required | An organization API key: Organization settings → API Keys in env0 (Viewer is enough). |
| API key secret | required | Kept in Studio's keystore. The secret shown once when the key is made. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `id` |  | The organizations the key can see |
| `projects` | `id` |  | Projects of each organization |
| `environments` | `id` |  | Environments of each organization, archived ones too, with their latest deployment |
| `templates` | `id` |  | Templates of each organization (blueprints in the API) |

Projects, environments and templates are read organization by organization. Every stream is read whole each sync; pick full refresh with overwrite, or append with dedupe on `id`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
