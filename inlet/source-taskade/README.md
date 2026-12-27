# Inlet source: Taskade

Reads the workspaces, folders, projects and tasks of a [Taskade](https://www.taskade.com/) account into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Taskade's API documentation, in the shape it documents. This source has **not been run against a real Taskade account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-taskade-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Taskade**, and fill in the form.

## Signing in

**Personal access token**: in Taskade, **Settings → API → Personal access tokens**, make a token. It is sent as a bearer token and reads what your account can see.

**Test source** lists your workspaces. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Personal access token | required | Kept in Studio's keystore. A Taskade personal access token: Settings → API → Personal access tokens. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `workspaces` | `id` |  | Your workspaces |
| `folders` | `id` |  | The folders of every workspace |
| `projects` | `id` |  | The projects in every folder |
| `tasks` | `id` |  | The tasks of every project, with their parent task and whether they are done |

Projects are read folder by folder and tasks project by project, 100 at a time. The streams are read whole on each sync; pick full refresh with overwrite, or append with dedupe on the key.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
