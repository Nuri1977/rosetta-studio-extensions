# Inlet source: Changedetection.io

Reads the watched pages, tags, the history of changes of each watch and system information from a [changedetection.io](https://changedetection.io) server into a warehouse, through its REST API (`/api/v1`). It works with your own server and with the hosted service.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from changedetection.io's API documentation, in the shape it documents. This source has **not been run against a real changedetection.io account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-changedetection-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Changedetection.io**, and fill in the form.

## Signing in

**Server address**: the address you open changedetection.io at, such as `http://192.168.1.10:5000`. Studio must be able to reach it.

**API key**: in changedetection.io, **Settings → API**, with API access switched on.

**Test source** reads the system information. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address you open changedetection.io at, such as http://192.168.1.10:5000, or your hosted address. |
| API key | required | Kept in Studio's keystore. In changedetection.io, Settings → API → the API key (API access must be switched on). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `watches` | `uuid` |  | Every watched page, with when it was last checked and last changed and its last error |
| `tags` | `uuid` |  | Tags (groups of watches) |
| `watch_history` | `watch_uuid`, `changed_at` |  | For each watch, the time of every saved change and the snapshot's path on the server |
| `system_info` | `server` |  | Version, how many watches and tags there are and the check queue |

The API gives its lists as objects keyed by ID; [hooks.js](hooks.js) turns them into rows. Every stream is read whole each time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
