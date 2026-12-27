# Inlet source: Raindrop.io

Reads the bookmarks (Raindrop.io calls them raindrops), collections and tags of a [Raindrop.io](https://raindrop.io) account into a warehouse, through its REST API (`https://api.raindrop.io/rest/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Raindrop.io's API documentation, in the shape it documents. This source has **not been run against a real Raindrop.io account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-raindrop-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Raindrop.io**, and fill in the form.

## Signing in

**Test token**: in Raindrop.io, **Settings → Integrations → For Developers → Create new app**, open the app and press **Create test token**. A test token reads your own account and is sent as a bearer token.

**Test source** shows your name. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Test token | required | Kept in Studio's keystore. In Raindrop.io, Settings → Integrations → For Developers → Create new app, open it and Create test token. |
| Include trash | `false` | Also read the bookmarks in the trash. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `raindrops` | `id` |  | Every bookmark outside the trash (and in it, with **Include trash**), 50 a page; `highlight_count` counts its highlights |
| `collections` | `id` |  | Top-level collections and the ones inside them |
| `tags` | `tag` |  | Each tag and how many bookmarks have it |

Every stream is read whole each time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
