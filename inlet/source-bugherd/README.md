# Inlet source: BugHerd

Reads the projects of a [BugHerd](https://bugherd.com) organization, the feedback and bug tasks in each, their task board columns and the organization's users into a warehouse, through the BugHerd API v2 (`https://www.bugherd.com/api_v2`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BugHerd's API documentation, in the shape it documents. This source has **not been run against a real BugHerd account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bugherd-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BugHerd**, and fill in the form.

## Signing in

1. **API key**: in BugHerd, **Settings → General Settings → API key** (organization owners and managers). It is sent as the user name of Basic sign-in, with `x` as the password, as BugHerd asks.
2. **Tasks changed since** (optional): a day to start the first read of tasks from.

**Test source** reads the organization's details. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In BugHerd, Settings → General Settings → API key (organization owners and managers). |
| Tasks changed since | none | Optional. On the first sync, read only tasks changed on or after this day (YYYY-MM-DD). Empty reads every task. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Projects, 100 a page |
| `tasks` | `id` | `updated_at` | Tasks of each project; after the first sync only those changed since (`updated_since`) |
| `columns` | `id` |  | Task board columns of each project |
| `users` | `id` |  | Users of the organization |

Tasks are read by what changed: each sync asks for tasks updated since the last one it saw, per project. The other streams are small and read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
