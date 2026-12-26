# Inlet source: Simplecast

Reads the podcasts and episodes of a [Simplecast](https://www.simplecast.com) podcast hosting account into a warehouse, through the Simplecast API (`https://api.simplecast.com`), with an API token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Simplecast's API documentation, in the shape it documents. This source has **not been run against a real Simplecast account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-simplecast-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Simplecast**, and fill in the form.

## Signing in

1. **API token**: in Simplecast, **Account Settings → Private Apps**, create an app and copy its token. It is sent as `Authorization: Bearer <token>`.

**Test source** lists one podcast (`GET /podcasts`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In Simplecast, Account Settings → Private Apps: create an app and copy its token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `podcasts` | `id` |  | Every podcast the token can see, with its status and episode count |
| `episodes` | `id` |  | The episodes of each podcast: number, season, type, status, length and publish time |

Pages come 100 records at a time, following `pages.next.href`. Every stream is read whole on each sync. Download and listener analytics are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
