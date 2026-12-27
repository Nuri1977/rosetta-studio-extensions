# Inlet source: OpenStatus

Reads the monitors, incidents, status pages, status reports and notification channels of an [OpenStatus](https://www.openstatus.dev) workspace into a warehouse, through its REST API (`/v1`), on OpenStatus Cloud or your own server.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OpenStatus's API documentation, in the shape it documents. This source has **not been run against a real OpenStatus account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-openstatus-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OpenStatus**, and fill in the form.

## Signing in

**API key**: in your OpenStatus workspace, **Settings** → **API Token** → create a key. It is sent in the `x-openstatus-key` header and kept in Studio's keystore.

**API address**: leave it for OpenStatus Cloud, or give the API address of your own server.

**Test source** reads the workspace's name.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from your OpenStatus workspace (Settings → API Token). |
| API address | `https://api.openstatus.dev` | https://api.openstatus.dev for OpenStatus Cloud, or the API address of your own OpenStatus server. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `monitors` | `id` |  | Every monitor, with its regions and assertions (request headers and bodies are left out, as they can hold secrets) |
| `incidents` | `id` |  | Every incident, with when it was acknowledged and resolved |
| `status_pages` | `id` |  | Every status page |
| `status_reports` | `id` |  | Every status report |
| `notifications` | `id` |  | Every notification channel, without its address or webhook |

OpenStatus's API has no paging or change filter, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
