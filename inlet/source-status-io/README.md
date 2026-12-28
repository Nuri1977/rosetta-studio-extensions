# Inlet source: Status.io

Reads the components, incidents (active and resolved) and maintenances (active, upcoming and resolved) of a [Status.io](https://status.io/) status page into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Status.io's API documentation, in the shape it documents. This source has **not been run against a real Status.io account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-status-io-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Status.io**, and fill in the form.

## Signing in

**API ID, API key and status page ID**: in Status.io, open the status page's **API** settings and copy the API ID, the API key and the status page ID. The ID and key are sent in the `x-api-id` and `x-api-key` headers.

**Test source** reads the page's components. The API key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API ID | required | The API ID from Status.io (status page, API), sent in the x-api-id header. |
| API key | required | Kept in Studio's keystore. The API key shown next to the API ID, sent in the x-api-key header. |
| Status page ID | required | The ID of the status page, shown on the same API page. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `components` | `_id` |  | Components and the containers they run in |
| `incidents` | `_id` |  | Incidents with state, status, times and messages; list says active or resolved |
| `maintenances` | `_id` |  | Maintenances with planned times and messages; list says active, upcoming or resolved |

Every stream is read whole each sync, so an incident that is resolved moves to the resolved list.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
