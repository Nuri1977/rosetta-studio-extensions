# Inlet source: NZBGet

Reads the status, download queue, history and news server volumes of an [NZBGet](https://nzbget.com) downloader into a warehouse, through its JSON-RPC API (`/jsonrpc`). NZBGet runs on your own machine, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NZBGet's API documentation, in the shape it documents. This source has **not been run against a real NZBGet account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nzbget-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NZBGet**, and fill in the form.

## Signing in

**NZBGet address**: the address of the NZBGet web interface, such as `http://192.168.1.30:6789`. Studio must be able to reach it.

**Username** and **Password**: `ControlUsername` and `ControlPassword` from **Settings** → **Security**, or the restricted user, which may also read. They are sent with basic sign-in; the password is kept in Studio's keystore.

**Test source** reads NZBGet's version.

## Settings

| Field | Default | Notes |
|---|---|---|
| NZBGet address | required | The address of the NZBGet web interface, such as http://192.168.1.30:6789. |
| Username | required | ControlUsername (or RestrictedUsername) from Settings → Security. |
| Password | required | Kept in Studio's keystore. The password that goes with that username. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `status` | `server_time` |  | One row: speeds, sizes, free disk space and what is paused, as of the sync |
| `queue` | `nzb_id` |  | Every download in the queue |
| `history` | `nzb_id` |  | Finished and failed downloads NZBGet still keeps |
| `server_volumes` | `server_id` |  | Data downloaded from each news server (server 0 is the total) |

NZBGet's API has no paging or change filter, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
