# Inlet source: Jellyfin

Reads the library items (movies, shows, seasons, episodes, music), libraries, users, devices, sessions and activity log of a [Jellyfin](https://jellyfin.org) server into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Jellyfin's API documentation, in the shape it documents. This source has **not been run against a real Jellyfin account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-jellyfin-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Jellyfin**, and fill in the form.

## Signing in

**Jellyfin address**: the address you open Jellyfin at, with its path if it has one.

**API key**: in Jellyfin, **Dashboard** → **API Keys** → **+**. Only an administrator can make one, and it reads the whole server.

**Test source** reads the server's name and version. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Jellyfin address | required | The address you open Jellyfin at, such as https://media.example.com. |
| API key | required | Kept in Studio's keystore. In Jellyfin, Dashboard → API Keys → + (an administrator makes it). |
| Activity since | none | The first sync reads the activity log from this date (YYYY-MM-DD); later syncs read only new entries. Empty means the last 90 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `items` | `id` |  | Movies, shows, seasons, episodes, music albums and tracks, and collections across all libraries |
| `libraries` | `id` |  | Libraries, with their folders |
| `users` | `id` |  | Users, with administrator and disabled flags |
| `devices` | `id` |  | Devices that have signed in |
| `sessions` | `id` |  | Sessions active now, with what is playing |
| `activity_log` | `id` | `date` | The activity log, read only since the last sync |

Items, libraries, users, devices and sessions have no changed-since filter, so they are read whole on each sync. `run_time_ticks` counts 100-nanosecond ticks (10,000,000 per second). Watch history per user is not read yet.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
