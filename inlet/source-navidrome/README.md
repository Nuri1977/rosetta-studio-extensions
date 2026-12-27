# Inlet source: Navidrome

Reads the artists, albums, songs, playlists and genres of a [Navidrome](https://www.navidrome.org) music server into a warehouse, through the Subsonic API it serves (`/rest`). It reads the library's details, not the music files. Navidrome runs on your own server, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Navidrome's API documentation, in the shape it documents. This source has **not been run against a real Navidrome account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-navidrome-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Navidrome**, and fill in the form.

## Signing in

**Navidrome address**: the address of your Navidrome server, such as `https://music.example.com`.

**Username** and **Password**: a Navidrome user. The password is kept in Studio's keystore and never sent; each request carries a salted MD5 token made from it, as the Subsonic API asks. Play counts, stars and ratings are that user's.

**Test source** pings the server.

## Settings

| Field | Default | Notes |
|---|---|---|
| Navidrome address | required | The address of your Navidrome server, such as https://music.example.com. |
| Username | required | A Navidrome user. |
| Password | required | Kept in Studio's keystore. That user's password. Only a salted hash of it is sent, as the Subsonic API asks. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `artists` | `id` |  | Every album artist |
| `albums` | `id` |  | Every album, in name order |
| `songs` | `id` |  | Every song, with its file details and the user's play count |
| `playlists` | `id` |  | The user's playlists and public ones |
| `genres` | `value` |  | Every genre, with song and album counts |

The Subsonic API has no change filter, so every stream is read whole on each sync, 500 albums or songs at a time. `songs` uses an empty search, which Navidrome answers with every song.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
