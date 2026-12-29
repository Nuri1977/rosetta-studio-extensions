# Inlet source: Discogs

Reads the record collection of a [Discogs](https://www.discogs.com/) user, with each release's artists, labels, formats, genres and styles, the collection folders, the wantlist and the marketplace inventory with prices and conditions, into a warehouse, through the Discogs API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Discogs's API documentation, in the shape it documents. This source has **not been run against a real Discogs account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-discogs-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Discogs**, and fill in the form.

## Signing in

On discogs.com, open **Settings → Developers** and **Generate new token**. Fill in the **Username** and the **Personal access token**. Another user's collection and wantlist are only read if they are public; inventory shows only listings for sale unless it is your own.

**Test source** checks who the token belongs to.

## Settings

| Field | Default | Notes |
|---|---|---|
| Username | required | The Discogs username whose collection, wantlist and inventory to read. |
| Personal access token | required | Kept in Studio's keystore. A Discogs personal access token (Settings, Developers, Generate new token); it is sent in the Authorization header. A private collection or wantlist is only read for its owner. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `collection_releases` | `instance_id` |  | Each copy in the collection (instance), with folder, date added, rating, notes and the release's title, year, artists, labels, formats, genres and styles |
| `collection_folders` | `id` |  | The collection folders and how many copies each holds |
| `wantlist` | `release_id` |  | Releases on the wantlist, with rating and notes |
| `inventory` | `id` |  | Marketplace listings, with status, price, conditions, where they ship from and the release |

Every stream is read whole on each sync, 100 records a request. Discogs allows 60 requests a minute with a token; the core waits when it is told to slow down.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
