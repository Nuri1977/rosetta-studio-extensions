# Inlet source: TMDB

Reads film and TV data from [The Movie Database (TMDB)](https://www.themoviedb.org/) into a warehouse: the most popular movies and TV shows, the week's trending titles, and the genre lists that their genre IDs point to.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from TMDB's API documentation, in the shape it documents. This source has **not been run against a real TMDB account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tmdb-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → TMDB**, and fill in the form.

## Signing in

The **API Read Access Token** from the API page of your TMDB account settings, sent as a bearer token.

**Test source** checks the token.

## Settings

| Field | Default | Notes |
|---|---|---|
| API read access token | required | Kept in Studio's keystore. The API Read Access Token (a long token) from the API page of your TMDB account settings. |
| Language | `en-US` | The language of titles and overviews, such as en-US or de-DE. |
| Pages | `5` | How many pages of 20 the popular and trending streams read each sync. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `popular_movies` | `id` |  | One row per popular movie, most popular first |
| `popular_tv` | `id` |  | One row per popular TV show |
| `trending` | `media_type`, `id` |  | One row per trending movie or show this week |
| `movie_genres` | `id` |  | One row per movie genre |
| `tv_genres` | `id` |  | One row per TV genre |

Every stream is a full refresh, read 20 titles a page up to the pages set. TMDB asks apps that show its data to credit it, and its free API is for non-commercial use; read its terms before you use the data in a product.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
