# Inlet source: Bunny Stream

Reads the videos (with views, watch time, encoding state and size) and collections of a [Bunny Stream](https://bunny.net/stream/) video library into a warehouse, through bunny.net's Stream API. For pull zones, storage zones and the list of libraries, see the bunny.net source.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from bunny.net's API documentation, in the shape it documents. This source has **not been run against a real bunny.net account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bunny-stream-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bunny Stream**, and fill in the form.

## Signing in

**Library ID and API key**: in bunny.net, open **Stream**, pick the library, then **API**. Copy the library ID and the library's API key (each library has its own key; the account API key does not work here). The key is sent in the `AccessKey` header.

**Test source** reads the first video. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Library ID | required | The ID of the video library (Stream, the library, API). |
| Library API key | required | Kept in Studio's keystore. The API key of that library (on the same page; not the account API key). Sent in the AccessKey header. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `videos` | `guid` |  | Every video, with views, watch time, encoding state and size |
| `collections` | `guid` |  | Every collection, with its video count |

Both streams are read whole each sync, 100 a page, so view counts and encoding state stay current. One connection reads one library; add a connection for each library.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
