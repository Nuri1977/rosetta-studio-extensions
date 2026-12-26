# Inlet source: SproutVideo

Reads the videos, playlists and tags of a [SproutVideo](https://sproutvideo.com) video hosting account into a warehouse, through the SproutVideo API (`https://api.sproutvideo.com/v1`), with an API key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SproutVideo's API documentation, in the shape it documents. This source has **not been run against a real SproutVideo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sproutvideo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SproutVideo**, and fill in the form.

## Signing in

1. **API key**: in SproutVideo, open **Account → API** and copy the key. It is sent in the `SproutVideo-Api-Key` header.

**Test source** lists one tag (`GET /v1/tags`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In SproutVideo, Account → API: copy the API key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `videos` | `id` |  | Every video: title, state, privacy, length, size, play count and tags (no embed code, assets or security token) |
| `playlists` | `id` |  | Every playlist, with the ids of its videos (no password or security token) |
| `tags` | `id` |  | Every tag, with the ids of its videos |

Pages come 100 records at a time, until the answer has no `next_page`. Every stream is read whole on each sync. View analytics and folders are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
