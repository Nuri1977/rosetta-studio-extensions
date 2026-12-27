# Inlet source: WorkOS

Reads the organizations, users (User Management), organization memberships, directories (Directory Sync) and SSO connections of a [WorkOS](https://workos.com) environment into a warehouse, through the WorkOS API (`api.workos.com`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from WorkOS's API documentation, in the shape it documents. This source has **not been run against a real WorkOS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-workos-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → WorkOS**, and fill in the form.

## Signing in

**API key**: in the WorkOS Dashboard, **API Keys**: the `sk_…` secret key of the environment to read. Production and staging have separate keys.

**Test source** lists one organization. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In the WorkOS Dashboard, API Keys: the sk_… secret key of the environment to read (production or staging). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `id` |  | Organizations, with their domains |
| `users` | `id` |  | User Management users |
| `organization_memberships` | `id` |  | Memberships of every organization, with role and status |
| `directories` | `id` |  | Directory Sync directories |
| `connections` | `id` |  | SSO connections |

The lists page by cursor (`after`) and have no changed-since filter, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
