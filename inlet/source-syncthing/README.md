# Inlet source: Syncthing

Reads the folders, devices, folder sync status, connections and statistics of a [Syncthing](https://syncthing.net) instance into a warehouse, through its REST API (`/rest`). Syncthing runs on your own machines, so the address is yours to give, and each instance is read on its own.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Syncthing's API documentation, in the shape it documents. This source has **not been run against a real Syncthing account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-syncthing-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Syncthing**, and fill in the form.

## Signing in

**GUI address**: the address of the Syncthing web GUI, such as `http://127.0.0.1:8384`. Studio must be able to reach it; Syncthing listens only on the local machine unless you change the GUI listen address.

**API key**: in the Syncthing GUI, **Actions** → **Settings** → **General** → **API Key**. It is sent in the `X-API-Key` header and kept in Studio's keystore.

**Test source** reads Syncthing's version.

## Settings

| Field | Default | Notes |
|---|---|---|
| GUI address | required | The address of the Syncthing web GUI, such as http://127.0.0.1:8384. |
| API key | required | Kept in Studio's keystore. The API key from Actions → Settings → General in the Syncthing GUI. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `folders` | `id` |  | Every shared folder, with the devices it is shared with |
| `devices` | `device_id` |  | Every known device |
| `folder_status` | `folder_id` |  | Sync state, sizes and what is still needed, one row per folder |
| `connections` | `device_id` |  | The connection to each device |
| `device_stats` | `device_id` |  | When each device was last seen |
| `folder_stats` | `folder_id` |  | The last scan and last synced file of each folder |

Syncthing's REST API has no paging or change filter, so every stream is read whole on each sync; `folder_status` asks once per folder.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
