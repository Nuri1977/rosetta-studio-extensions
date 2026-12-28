# Inlet source: Last.fm

Reads one user's scrobbles, loved tracks, top artists and tracks, and profile from [Last.fm](https://www.last.fm/) into a warehouse, through the Last.fm API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Last.fm's API documentation, in the shape it documents. This source has **not been run against a real Last.fm account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-lastfm-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Last.fm**, and fill in the form.

## Signing in

**API key**: create an API account at last.fm/api/account/create and copy its API key; it is sent as the `api_key` parameter and kept in Studio's keystore. The **Username** is the Last.fm user to read; their scrobbles must be public.

**Test source** reads the user's profile.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Last.fm API key (last.fm/api/account/create). Sent as the api_key parameter. |
| Username | required | The Last.fm user to read. |
| Top period | `overall` | The period for top artists and tracks: overall, 7day, 1month, 3month, 6month or 12month. |
| Start date | none | Read scrobbles from this day on (YYYY-MM-DD). Empty reads the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `recent_tracks` | `played_at`, `artist`, `track` | `played_at` | Scrobbles: each play with track, artist and album (the track playing now is left out until it is scrobbled) |
| `loved_tracks` | `artist`, `track` |  | Tracks the user loved, with when |
| `top_artists` | `period`, `name` |  | The user's top artists for the chosen period, with rank and play count |
| `top_tracks` | `period`, `artist`, `name` |  | The user's top tracks for the chosen period, with rank and play count |
| `user_info` | `name` |  | One row: the user's profile and totals |

`recent_tracks` reads only scrobbles since the newest one already read; the other streams are read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
