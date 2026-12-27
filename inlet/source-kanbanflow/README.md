# Inlet source: KanbanFlow

Reads the columns, swimlanes, users and tasks of a [KanbanFlow](https://kanbanflow.com/) board into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from KanbanFlow's API documentation, in the shape it documents. This source has **not been run against a real KanbanFlow account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kanbanflow-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → KanbanFlow**, and fill in the form.

## Signing in

**API token**: on the board, **Menu → Settings → API & Webhooks → Add API token**. A token belongs to one board, so a connection reads one board; add a connection per board. The token is sent as HTTP basic sign-in with the user name `apiToken`, as KanbanFlow asks.

**Test source** reads the board's name. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A board API token: on the board, Menu → Settings → API & Webhooks → Add API token. A token reads one board. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `columns` | `unique_id` |  | The board's columns, in order |
| `swimlanes` | `unique_id` |  | The board's swimlanes (none on a board without them) |
| `users` | `id` |  | The users of the board |
| `tasks` | `id` |  | Every task, read column by column, with its time spent, dates, subtasks and labels |

The streams are read whole on each sync; pick full refresh with overwrite, or append with dedupe on the key.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
