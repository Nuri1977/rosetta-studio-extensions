# Inlet source: POEditor

Reads the projects, project languages (with progress), terms and contributors of a [POEditor](https://poeditor.com/) localization account into a warehouse, through its API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from POEditor's API documentation, in the shape it documents. This source has **not been run against a real POEditor account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-poeditor-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → POEditor**, and fill in the form.

## Signing in

**API token**: in POEditor, open **Account settings**, then **API Access**, and copy the read-only token (or the full one). It is sent in each request's form body, as the API asks.

**Test source** lists the projects. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A read-only (or full) API token from POEditor (Account settings, API Access). Sent in each request body. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Projects with whether they are public or open |
| `languages` | `project_id`, `code` |  | Languages per project with translation counts and progress |
| `terms` | `project_id`, `term`, `context` |  | Terms per project with context, plural, reference, tags and times (no translations) |
| `contributors` | `email` |  | Contributors with their project permissions |

Every stream is read whole each sync; languages and terms are read project by project.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
