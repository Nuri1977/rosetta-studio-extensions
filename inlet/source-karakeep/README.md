# Inlet source: Karakeep

Reads the bookmarks, lists, tags and highlights of a [Karakeep](https://karakeep.app) server (the app was called Hoarder before 2025) into a warehouse, through its REST API (`/api/v1`). It works with your own server and with a hosted one.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Karakeep's API documentation, in the shape it documents. This source has **not been run against a real Karakeep account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-karakeep-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Karakeep**, and fill in the form.

## Signing in

**Server address**: the address you open Karakeep at, such as `http://192.168.1.10:3000`. Studio must be able to reach it.

**API key**: in Karakeep, **User Settings → API Keys → New API key**, and copy it (it is shown once).

**Test source** reads your own user (`/api/v1/users/me`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address you open Karakeep at, such as http://192.168.1.10:3000 or https://try.karakeep.app. |
| API key | required | Kept in Studio's keystore. In Karakeep, User Settings → API Keys → New API key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `bookmarks` | `id` |  | Every bookmark (links, notes and files), with its tags and the page's details, without the saved page text |
| `lists` | `id` |  | Lists, manual and smart |
| `tags` | `id` |  | Tags and how many bookmarks each has |
| `highlights` | `id` |  | Highlights made in saved pages |

Every stream is read whole each time; bookmarks and highlights come 100 a page by cursor.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
