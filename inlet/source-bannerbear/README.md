# Inlet source: Bannerbear

Reads the templates of a [Bannerbear](https://www.bannerbear.com) project and the images, videos, animated GIFs and collections made from them into a warehouse, through the Bannerbear API v2 (`https://api.bannerbear.com/v2`). It only reads; it makes no new images.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Bannerbear's API documentation, in the shape it documents. This source has **not been run against a real Bannerbear account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bannerbear-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bannerbear**, and fill in the form.

## Signing in

1. **Project API key**: in Bannerbear, open the project, **Settings → API Key**. Each key belongs to one project. It is sent as a Bearer token.

**Test source** checks the key and names its project. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Project API key | required | Kept in Studio's keystore. In Bannerbear, open the project, Settings → API Key. Each key belongs to one project. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `templates` | `uid` |  | Templates, with the layers each can change |
| `images` | `uid` |  | Images made, with their status and links |
| `videos` | `uid` |  | Videos made, with length and render progress |
| `animated_gifs` | `uid` |  | Animated GIFs made |
| `collections` | `uid` |  | Collections made from template sets |

Lists page 100 at a time. The API has no filter for what changed, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
