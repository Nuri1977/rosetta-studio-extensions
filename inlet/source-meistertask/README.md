# Inlet source: MeisterTask

Reads the projects, sections, labels, people and tasks of a [MeisterTask](https://www.meistertask.com/) account into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from MeisterTask's API documentation, in the shape it documents. This source has **not been run against a real MeisterTask account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-meistertask-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → MeisterTask**, and fill in the form.

## Signing in

**Personal access token**: in your Meister account, **Developer → Personal access tokens**, make a token with the meistertask scope. It is sent as a bearer token and reads the projects your account belongs to.

**Test source** reads one project. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Personal access token | required | Kept in Studio's keystore. A Meister personal access token with the meistertask scope: in your Meister account, Developer → Personal access tokens. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Every project, active and archived |
| `sections` | `id` |  | The sections (columns) of every project |
| `labels` | `id` |  | The labels of every project |
| `persons` | `id` |  | The people you share projects with |
| `tasks` | `id` |  | Every task in your projects, open, done and archived, with its section, assignee, due time and tracked seconds |

MeisterTask writes status as a number (for tasks: 1 open, 2 done, 8 trashed, 18 done and archived). The streams are read whole on each sync, 50 at a time; pick full refresh with overwrite, or append with dedupe on the key.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
