# Inlet source: MusicBrainz

Reads the artists you choose, with their release groups (albums, singles), releases and recordings, from the [MusicBrainz](https://musicbrainz.org/) open music encyclopedia into a warehouse, through its web service.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from MusicBrainz's API documentation, in the shape it documents. This source has **not been run against a real MusicBrainz account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-musicbrainz-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → MusicBrainz**, and fill in the form.

## Signing in

MusicBrainz's web service needs no account or key for reading. Fill in the **Artist IDs** and, if you like, a **Contact** address that is added to the User-Agent header. MusicBrainz allows about one request a second; the core waits when it is told to slow down. The data is CC0 (artist ratings and tags are CC BY-NC-SA).

**Test source** reads the first artist.

## Settings

| Field | Default | Notes |
|---|---|---|
| Artist IDs | required | MusicBrainz artist IDs (the code in a musicbrainz.org/artist/ address), separated by commas. |
| Contact | none | Optional web address or email that MusicBrainz can reach you at; it is added to the User-Agent header, as MusicBrainz asks of applications. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `artists` | `id` |  | The chosen artists, with type, country, dates, area, rating, aliases, tags and genres |
| `release_groups` | `artist_id`, `id` |  | Release groups (albums, singles, EPs) of each chosen artist |
| `releases` | `artist_id`, `id` |  | Releases of each chosen artist, with labels and catalog numbers |
| `recordings` | `artist_id`, `id` |  | Recordings (tracks) of each chosen artist, with length and ISRCs |

Every stream is read whole on each sync, 100 records a request, at about one request a second, so an artist with thousands of recordings takes minutes. A record shared by two chosen artists comes once for each (`artist_id`).

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
