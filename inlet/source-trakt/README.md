# Inlet source: Trakt

Reads the watch history, ratings and watchlist of a public [Trakt](https://trakt.tv/) profile into a warehouse, through the Trakt API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Trakt's API documentation, in the shape it documents. This source has **not been run against a real Trakt account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-trakt-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Trakt**, and fill in the form.

## Signing in

**Client ID**: in Trakt, **Settings → Your API Apps → New Application**, then copy its Client ID. It is sent in the `trakt-api-key` header, with `trakt-api-version: 2`. **User name** is the profile to read (its slug, or the profile's address); the profile must be public, since this source does not sign in as the user.

**Test source** reads the profile. The Client ID is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Client ID | required | Kept in Studio's keystore. The Client ID of a Trakt API app: Settings → Your API Apps → New Application. |
| User name | required | The Trakt user (the slug in the profile's address). The profile must be public. |
| Start date | none | Read history watched on or after this day (YYYY-MM-DD). Empty for all of it. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `history` | `id` | `watched_at` | Every movie and episode watched, with the show and IDs |
| `ratings` | `type`, `item_trakt_id` |  | Ratings of movies, shows, seasons and episodes |
| `watchlist` | `id` |  | The watchlist, with rank and notes |

Ratings and watchlist are read whole on each sync; pick full refresh with overwrite for them. A private profile answers 401, so it cannot be read with a Client ID alone.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
