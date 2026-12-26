# Inlet source: Lokalise

Reads the translation projects of a [Lokalise](https://lokalise.com) team, with their keys, contributors, tasks and languages, into a warehouse, through the Lokalise API v2 (`https://api.lokalise.com/api2`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Lokalise's API documentation, in the shape it documents. This source has **not been run against a real Lokalise account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-lokalise-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Lokalise**, and fill in the form.

## Signing in

1. **API token**: in Lokalise, open your profile, **Profile settings → API tokens**; a read-only token is enough. It is sent in the `X-Api-Token` header.

**Test source** reads the first project. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In Lokalise, your profile → Profile settings → API tokens. A read-only token is enough. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `project_id` |  | Every project the token can see, with settings and statistics as JSON |
| `keys` | `key_id` |  | Keys of each project, with names per platform, 100 a page |
| `contributors` | `project_id`, `user_id` |  | Contributors of each project, with their languages and rights |
| `tasks` | `task_id` |  | Translation and review tasks of each project |
| `languages` | `project_id`, `lang_id` |  | Languages of each project |

Times come from the API's Unix timestamp fields. The API has no filter for what changed, so every stream is read whole on each sync; translations themselves are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
