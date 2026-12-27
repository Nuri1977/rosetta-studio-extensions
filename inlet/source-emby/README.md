# Inlet source: Emby

Reads the users, libraries, media items (movies, shows, episodes, music and books), activity log, sessions and devices of an [Emby](https://emby.media) media server into a warehouse, through Emby's REST API. Emby runs on your own machine or network, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Emby's API documentation, in the shape it documents. This source has **not been run against a real Emby account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-emby-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Emby**, and fill in the form.

## Signing in

**Server address**: the address you open Emby at, such as `http://192.168.1.10:8096`. Studio must be able to reach it.

**API key**: in Emby, **Settings → Advanced → API Keys → New API Key**. An API key sees the whole server.

**Test source** reads the server information (`/System/Info`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address you open Emby at, such as http://192.168.1.10:8096. |
| API key | required | Kept in Studio's keystore. In Emby, Settings → Advanced → API Keys → New API Key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Users, with whether each is an administrator or disabled, and last login |
| `libraries` | `item_id` |  | Libraries and their folders |
| `items` | `id` |  | Every movie, show, season, episode, album, track, book and video, with its main details |
| `activity_log` | `id` | `date` | The server's activity log, read newest first and only back to the last sync |
| `sessions` | `id` |  | Who is connected now and what they are playing |
| `devices` | `id` |  | Devices that have used the server |

Times of play (`RunTimeTicks`) are in ticks of 100 nanoseconds, as Emby gives them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
