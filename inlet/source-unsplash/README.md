# Inlet source: Unsplash

Reads an [Unsplash](https://unsplash.com/) photographer's numbers into a warehouse: their profile with photo, like, follower and download counts, every photo with its likes, their collections, and the Unsplash topics.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Unsplash's API documentation, in the shape it documents. This source has **not been run against a real Unsplash account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-unsplash-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Unsplash**, and fill in the form.

## Signing in

The **Access Key** of an app you made on the Unsplash developers page, sent as Authorization: Client-ID, and the **username** to read.

**Test source** reads the user's profile.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access key | required | Kept in Studio's keystore. The Access Key of an app you made on the Unsplash developers page. |
| Username | required | The Unsplash username to read, as in unsplash.com/@username. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `user` | `id` |  | One row: the user's profile and totals |
| `photos` | `id` |  | One row per photo of the user, newest first |
| `collections` | `id` |  | One row per collection of the user |
| `topics` | `id` |  | One row per Unsplash topic |

Every stream is a full refresh, read 30 a page following the Link header. A new app in demo mode allows 50 requests an hour, enough for about 1,400 photos a sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
