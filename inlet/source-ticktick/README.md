# Inlet source: TickTick

Reads the lists (projects), their kanban sections and the open tasks of a [TickTick](https://ticktick.com/) account into a warehouse, through the TickTick Open API. Dida365 accounts work too.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from TickTick's API documentation, in the shape it documents. This source has **not been run against a real TickTick account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ticktick-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → TickTick**, and fill in the form.

## Signing in

**Access token**: register an app in the TickTick developer center (developer.ticktick.com), go through its OAuth sign-in once with the `tasks:read` scope, and paste the access token it gives. It is sent as a bearer token; make a new one when TickTick ends it.

**Test source** lists the lists. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access token | required | Kept in Studio's keystore. An OAuth access token for the TickTick Open API with the tasks:read scope, made with an app from the TickTick developer center. Sent as a bearer token. |
| Service | `ticktick.com` | ticktick.com, or dida365.com for Dida365 accounts. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Every list, with its folder and view |
| `sections` | `id` |  | Kanban sections of each list |
| `tasks` | `id` |  | Open tasks of each list, with checklist items and reminders |
| `inbox_tasks` | `id` |  | Open tasks in the Inbox |

Everything is read whole each sync. The Open API gives open tasks only, so a task leaves `tasks` when it is completed or deleted. Times come in UTC.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
