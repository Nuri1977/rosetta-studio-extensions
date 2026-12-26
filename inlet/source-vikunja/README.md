# Inlet source: Vikunja

Reads the projects, tasks, labels and teams of a [Vikunja](https://vikunja.io) server, self-hosted or Vikunja Cloud, into a warehouse, through its REST API (`<address>/api/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Vikunja's API documentation, in the shape it documents. This source has **not been run against a real Vikunja account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-vikunja-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Vikunja**, and fill in the form.

## Signing in

1. **Vikunja address**: the address you open it at.
2. **API token**: in Vikunja, **Settings → API Tokens → Create a token**, with read permission for projects, tasks, labels and teams. It starts with `tk_` and is sent as a bearer token.

**Test source** reads your user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Vikunja address | required | The address you open Vikunja at, such as https://vikunja.example.com or https://app.vikunja.cloud. |
| API token | required | Kept in Studio's keystore. In Vikunja, Settings → API Tokens → Create a token, with read permission for projects, tasks, labels and teams. It starts with tk_. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Every project you can open, archived ones too |
| `tasks` | `id` |  | Tasks in every project, with labels and assignees as JSON; Vikunja writes an empty date as year 1 |
| `labels` | `id` |  |  |
| `teams` | `id` |  | Teams you belong to, with members as JSON |

Lists are read 50 a page. The API has no filter for what changed that every version shares, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
