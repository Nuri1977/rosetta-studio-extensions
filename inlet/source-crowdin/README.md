# Inlet source: Crowdin

Reads the localization projects of a [Crowdin](https://crowdin.com) or Crowdin Enterprise account, with their files, source strings, tasks and translation progress per language, into a warehouse, through the Crowdin API v2 (`https://api.crowdin.com/api/v2`, or `https://<organization>.api.crowdin.com/api/v2`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Crowdin's API documentation, in the shape it documents. This source has **not been run against a real Crowdin account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-crowdin-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Crowdin**, and fill in the form.

## Signing in

1. **Personal access token**: in Crowdin, **Account settings → API → New token**, with read scopes for projects, source files and strings, and tasks. It is sent as a bearer token.
2. **Organization**: only for Crowdin Enterprise, the first part of your address (`<organization>.crowdin.com`). Leave it empty for crowdin.com.

**Test source** reads your own Crowdin profile. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Personal access token | required | Kept in Studio's keystore. In Crowdin, Account settings → API → New token. Read scopes for projects, source files and strings, and tasks are enough. |
| Organization (Crowdin Enterprise) | none | Only for Crowdin Enterprise: the first part of your address, as in <organization>.crowdin.com. Leave empty for crowdin.com. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Every project the token can see |
| `files` | `id` |  | Source files of each project |
| `strings` | `id` |  | Source strings of each project, 100 a page; plural text as JSON |
| `tasks` | `id` |  | Translation and proofreading tasks of each project |
| `language_progress` | `project_id`, `language_id` |  | Words and phrases translated and approved, per project and target language |

The API has no filter for what changed, so every stream is read whole on each sync; translations themselves are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
