# Inlet source: GoCD

Reads the agents, pipelines, pipeline runs, environments and users of a [GoCD](https://www.gocd.org) server into a warehouse, through its REST API (`/go/api`). GoCD runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from GoCD's API documentation, in the shape it documents. This source has **not been run against a real GoCD account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gocd-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → GoCD**, and fill in the form.

## Signing in

**GoCD address**: your server's address, such as `https://gocd.example.com`, without `/go`. Studio must be able to reach it.

**Access token**: a personal access token from the user menu, **Personal Access Tokens** (GoCD 19.2 or later), sent as a Bearer token. Agents, pipeline groups, environments and users need an admin user; pipeline history needs view rights on each pipeline.

**Test source** reads `/go/api/current_user`. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| GoCD address | required | The address of your GoCD server, such as https://gocd.example.com (without /go). |
| Access token | required | Kept in Studio's keystore. A personal access token, made under your user menu, Personal Access Tokens. Reading agents, environments and users needs an admin. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `agents` | `uuid` |  | Agents, with their state, resources and environments |
| `pipelines` | `name` |  | Every pipeline, with its group |
| `pipeline_runs` | `name`, `counter` |  | The run history of each pipeline, with its build cause and stages |
| `environments` | `name` |  | Environments with their pipelines and variables |
| `users` | `login_name` |  | Users (needs an admin) |

Each endpoint asks for its own API version in the `Accept` header (agents v7, users v2, environments v3, the rest v1). Pipeline history pages with next links, 100 runs at a time; GoCD has no changed-since filter, so every stream, history included, is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
