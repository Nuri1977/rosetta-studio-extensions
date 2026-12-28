# Inlet source: RAWG

Reads video games with their ratings, genres and platforms, and the genres, platforms and stores lists, from [RAWG](https://rawg.io/), a video games database, into a warehouse.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from RAWG's API documentation, in the shape it documents. This source has **not been run against a real RAWG account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-rawg-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → RAWG**, and fill in the form.

## Signing in

**API key**: get a free key at rawg.io/apidocs; it is sent as the `key` parameter and kept in Studio's keystore. RAWG's terms ask you to name RAWG as the source, with a link, wherever you show its data.

**Test source** counts RAWG's genres.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A RAWG API key (rawg.io/apidocs). Sent as the key parameter. |
| Start date | none | Read games updated on or after this day (YYYY-MM-DD). Empty reads the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `games` | `id` | `updated` | Games updated since the start date, with release date, ratings, Metacritic score, play time and lists of genres, platforms, stores and tags |
| `genres` | `id` |  | Game genres with their game counts |
| `platforms` | `id` |  | Platforms with their game counts and years |
| `parent_platforms` | `id` |  | Platform families (PC, PlayStation and so on) with their platforms |
| `stores` | `id` |  | Stores that sell games |

`games` reads only games updated since the last sync, going back a day each time (RAWG filters by whole days). The whole RAWG catalogue has hundreds of thousands of games, so an early start date makes a long first sync; the other streams are read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
