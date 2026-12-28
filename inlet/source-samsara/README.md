# Inlet source: Samsara

Reads the vehicles, drivers, addresses (geofences) and tags of a [Samsara](https://www.samsara.com/) organization into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Samsara's API documentation, in the shape it documents. This source has **not been run against a real Samsara account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-samsara-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Samsara**, and fill in the form.

## Signing in

**API token**: in Samsara, **Settings → Organization → API Tokens → Add an API token**, with read access to vehicles, drivers, addresses and tags. It is sent as a bearer token.

**Region**: `us` for api.samsara.com, `eu` for api.eu.samsara.com.

**Test source** lists one vehicle. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Samsara API token: Settings → Organization → API Tokens → Add an API token, with read access to vehicles, drivers, addresses and tags. |
| Region | `us` | Where the organization lives: us (api.samsara.com) or eu (api.eu.samsara.com). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `vehicles` | `id` |  | Vehicles, with their gateway and assigned driver |
| `drivers` | `id` |  | Drivers, active and deactivated as the API lists them |
| `addresses` | `id` |  | Addresses with their geofence |
| `tags` | `id` |  | Tags, with the vehicles, drivers and addresses in each |

Every stream is read whole on each sync, so pick full refresh with overwrite. Locations, trips and stats over time are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
