# Inlet source: JW Player

Reads the media library, playlists and players of a [JW Player](https://www.jwplayer.com/) (JWP) property into a warehouse, through its Management API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from JW Player's API documentation, in the shape it documents. This source has **not been run against a real JW Player account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-jw-player-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → JW Player**, and fill in the form.

## Signing in

**Property ID** is the 8-character ID of the property (site), and **API v2 secret** is that property's v2 secret: **Settings → API Credentials** in the JWP dashboard. The secret is sent as a bearer token.

**Test source** counts the media of the property. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Property ID | required | The 8-character property (site) ID: Properties in the JWP dashboard. |
| API v2 secret | required | Kept in Studio's keystore. The v2 API secret of that property: Settings → API Credentials in the JWP dashboard. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `media` | `id` |  | Every media item: title, description, tags, custom parameters, duration, status and publish dates |
| `playlists` | `id` |  | Playlists, with their type and settings |
| `players` | `id` |  | Players and their configuration |

Every stream is read whole on each sync, oldest first; pick full refresh with overwrite, or append with dedupe on `id`. Views and other analytics are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
