# Inlet source: Onfleet

Reads the delivery tasks, workers (drivers), teams and hubs of an [Onfleet](https://onfleet.com/) organization into a warehouse, through its REST API (v2).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Onfleet's API documentation, in the shape it documents. This source has **not been run against a real Onfleet account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-onfleet-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Onfleet**, and fill in the form.

## Signing in

**API key**: in the Onfleet dashboard, **Settings → API & Webhooks → API keys → Create**. It is sent as the user name of HTTP basic sign-in with an empty password, as Onfleet asks.

**Tasks from**: the first day of tasks to read; tasks are listed from that day to now.

**Test source** reads the organization. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An Onfleet API key: Settings → API & Webhooks → API keys → Create. |
| Tasks from | none | The first day of tasks to read (YYYY-MM-DD), by when they were created or completed. Empty reads from 2020-01-01. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `tasks` | `id` |  | Tasks from the start day, with their state (0 unassigned, 1 assigned, 2 active, 3 completed), destination and completion |
| `workers` | `id` |  | Workers, with their teams, vehicle and duty status |
| `teams` | `id` |  | Teams |
| `hubs` | `id` |  | Hubs |

Every stream is read whole on each sync, so pick full refresh with overwrite. Times that Onfleet gives in milliseconds are written as timestamps.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
