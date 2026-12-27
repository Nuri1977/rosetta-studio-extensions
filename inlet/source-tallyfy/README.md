# Inlet source: Tallyfy

Reads the templates (blueprints), the processes launched from them, each process's tasks and the members of a [Tallyfy](https://tallyfy.com/) organization into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Tallyfy's API documentation, in the shape it documents. This source has **not been run against a real Tallyfy account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tallyfy-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Tallyfy**, and fill in the form.

## Signing in

**Organization ID** and **Access token**: in Tallyfy, open **Settings**, then **Integrations**, then **REST API**, and copy both. The token is sent as a bearer token, with Tallyfy's `X-Tallyfy-Client` header.

**Test source** asks for one template. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Organization ID | required | Your organization ID, shown in Tallyfy under Settings, Integrations, REST API. |
| Access token | required | Kept in Studio's keystore. Your personal access token from the same page. Sent as a bearer token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `templates` | `id` |  | Templates (blueprints) |
| `processes` | `id` |  | Processes (runs), with status, progress and due date |
| `process_tasks` | `id` |  | Tasks of each process: status, owners, deadline and completion |
| `members` | `id` |  | Members of the organization |

Everything is read whole each sync; process tasks are read one process at a time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
