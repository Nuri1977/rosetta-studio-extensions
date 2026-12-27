# Inlet source: Split

Reads the workspaces (shown as projects in newer accounts), environments, feature flags, segments and traffic types of a [Split](https://www.split.io) account into a warehouse, through the Split Admin API (`api.split.io/internal/api/v2`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Split's API documentation, in the shape it documents. This source has **not been run against a real Split account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-split-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Split**, and fill in the form.

## Signing in

**Admin API key**: in Split, **Admin settings → API keys → Create API key**, with type **Admin**. A server-side or client-side SDK key does not work with this API.

**Test source** counts the workspaces. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Admin API key | required | Kept in Studio's keystore. In Split, Admin settings → API keys → Create API key, type Admin (a server-side SDK key does not work here). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `workspaces` | `id` |  | Workspaces (projects) |
| `environments` | `id` |  | Environments of every workspace |
| `feature_flags` | `id` |  | Feature flags (splits) of every workspace, with traffic type, rollout status and tags |
| `segments` | `workspace_id`, `name` |  | Segments of every workspace |
| `traffic_types` | `id` |  | Traffic types of every workspace |

The API has no changed-since filter, so every stream is read whole on each sync. Times are in milliseconds; they are written as timestamps.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
