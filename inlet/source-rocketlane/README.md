# Inlet source: Rocketlane

Reads the projects, tasks, users and time entries of a [Rocketlane](https://www.rocketlane.com/) account, a customer onboarding and professional services tool, into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Rocketlane's API documentation, in the shape it documents. This source has **not been run against a real Rocketlane account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-rocketlane-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Rocketlane**, and fill in the form.

## Signing in

**API key**: in Rocketlane, open **Settings**, then **API**, and make a key. It is sent in the `api-key` header.

**Test source** asks for one project. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from Rocketlane (Settings, API). Sent in the api-key header. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `project_id` |  | Projects, with customer, owner, status, dates, fee and custom fields |
| `tasks` | `task_id` |  | Tasks, with project, phase, status, dates, effort and assignees |
| `users` | `user_id` |  | Team members, customers and partners |
| `time_entries` | `time_entry_id` |  | Time logged on projects and tasks |

Everything is read whole each sync, so edits are picked up.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
