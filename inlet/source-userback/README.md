# Inlet source: Userback

Reads the feedback and projects of a [Userback](https://userback.io/) workspace into a warehouse, through its REST API 1.0.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Userback's API documentation, in the shape it documents. This source has **not been run against a real Userback account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-userback-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Userback**, and fill in the form.

## Signing in

**API token**: in Userback, **Workspace settings → API tokens**, then create a token. It is sent as a bearer token.

**Test source** counts the projects. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Userback API token: Workspace settings → API tokens. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `feedback` | `id` |  | Every feedback item: bugs, ideas, tasks and general feedback, with its workflow stage, page and screenshots |
| `projects` | `id` |  | The projects of the workspace |

Both streams are read whole on each sync (the API has no documented filter on the time a feedback item changed); pick full refresh with overwrite, or append with dedupe on `id`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
