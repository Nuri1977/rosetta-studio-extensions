# Inlet source: Neon

Reads the projects, branches, compute endpoints, databases and operations of a [Neon](https://neon.tech) account or organization into a warehouse, through the Neon API (`console.neon.tech/api/v2`). It reads the API's metadata about your databases, not the data inside them; use the Postgres source for that.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Neon's API documentation, in the shape it documents. This source has **not been run against a real Neon account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-neon-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Neon**, and fill in the form.

## Signing in

**API key**: in the Neon Console, **Account settings → API keys** for a personal key, or **Organization settings → API keys** for an organization key. The key is shown once.

**Organization ID**: only with a personal key that should read an organization's projects (`org-…`, in the organization's settings).

**Test source** lists one project. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In the Neon Console, Account settings → API keys (or Organization settings → API keys) → Create new API key (shown once). |
| Organization ID | none | Optional: the org-… ID to read projects from, needed with a personal key for an organization's projects. Leave empty for your own projects or an organization key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Projects, with region, Postgres version and usage counters |
| `branches` | `id` |  | Branches of every project |
| `endpoints` | `id` |  | Compute endpoints of every project, with autoscaling limits |
| `databases` | `id` |  | Databases of every branch |
| `operations` | `id` |  | Operations (the API's log of changes) of every project |

The API has no changed-since filter on these lists, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
