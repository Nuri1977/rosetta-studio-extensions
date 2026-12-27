# Inlet source: Drata

Reads the users, personnel, workspaces and controls of a [Drata](https://drata.com/) compliance account into a warehouse, through its public REST API (v2).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Drata's API documentation, in the shape it documents. This source has **not been run against a real Drata account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-drata-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Drata**, and fill in the form.

## Signing in

**API key**: in Drata, **Settings → API keys → Create API key**, with read permissions for users, personnel, workspaces and controls. It is sent as a bearer token. **Region**: `us`, `eu` or `apac`, where the account lives.

Drata answers 412 until its terms have been accepted in the app. **Test source** lists one workspace. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Drata API key: Settings → API keys → Create API key, with read permissions for users, personnel, workspaces and controls. |
| Region | `us` | Where the account lives: us (public-api.drata.com), eu (public-api.eu.drata.com) or apac (public-api.apac.drata.com). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Users, with their roles |
| `personnel` | `id` |  | Personnel, with their employment status and compliance checks |
| `workspaces` | `id` |  | Workspaces |
| `controls` | `workspace_id`, `id` |  | The controls of each workspace, with their flags, framework tags and topics (key: workspace and control) |

Controls are read workspace by workspace. Every stream is read whole on each sync (the API has no change filter), so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
