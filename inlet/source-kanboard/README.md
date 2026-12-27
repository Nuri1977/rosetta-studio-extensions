# Inlet source: Kanboard

Reads the projects, open and closed tasks, board columns, categories and users of a [Kanboard](https://kanboard.org) server into a warehouse, through its JSON-RPC API (`/jsonrpc.php`). Kanboard runs on your own server, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Kanboard's API documentation, in the shape it documents. This source has **not been run against a real Kanboard account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kanboard-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Kanboard**, and fill in the form.

## Signing in

**Server address**: the address you open Kanboard at, such as `https://kanboard.example.com`. Studio must be able to reach it.

**User name and API token**: leave the user name as `jsonrpc` and paste the application token from **Settings → API** to read every project, or give your own user name with a personal access token from **My profile → API** to read what you can see (the users list needs the application token or an admin).

**Test source** asks for the Kanboard version. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address you open Kanboard at, such as https://kanboard.example.com (without /jsonrpc.php). |
| User name | `jsonrpc` | jsonrpc to use the application API token (sees every project), or your own user name with a personal access token. |
| API token | required | Kept in Studio's keystore. Settings → API for the application token, or My profile → API for a personal access token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Every project |
| `tasks` | `id` |  | Open tasks in each project |
| `closed_tasks` | `id` |  | Closed tasks in each project |
| `columns` | `id` |  | Board columns of each project, with their task limits |
| `categories` | `id` |  | Task categories of each project |
| `users` | `id` |  | Users and their roles |

Kanboard gives times as Unix seconds, with 0 for none; those are stored as empty. Every stream is read whole each time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
