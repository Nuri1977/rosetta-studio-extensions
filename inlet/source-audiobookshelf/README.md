# Inlet source: Audiobookshelf

Reads the libraries, books and podcasts, authors, collections, your listening sessions and your progress from an [Audiobookshelf](https://www.audiobookshelf.org) server into a warehouse, through its REST API (`/api`). Audiobookshelf runs on your own machine or network, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Audiobookshelf's API documentation, in the shape it documents. This source has **not been run against a real Audiobookshelf account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-audiobookshelf-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Audiobookshelf**, and fill in the form.

## Signing in

**Server address**: the address you open Audiobookshelf at, such as `http://192.168.1.10:13378`. Studio must be able to reach it.

**API key**: in Audiobookshelf 2.26 or later, **Settings → API Keys → Add API Key**; on older versions, the API token shown under **Settings → Users →** your user.

**Test source** reads your own user (`/api/me`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address you open Audiobookshelf at, such as http://192.168.1.10:13378. |
| API key | required | Kept in Studio's keystore. In Audiobookshelf, Settings → API Keys → Add API Key (2.26 or later), or the API token under Settings → Users → your user. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `libraries` | `id` |  | Libraries and their folders |
| `library_items` | `id` |  | Every book or podcast in each library, with its main details |
| `authors` | `id` |  | Authors in each library |
| `collections` | `id` |  | Collections of books |
| `listening_sessions` | `id` | `updated_at` | Your listening sessions, read newest first and only back to the last sync |
| `media_progress` | `id` |  | Your progress on each book or episode, read whole each time |

Listening sessions and progress are those of the user the key belongs to.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
