# Inlet source: Typesense

Reads the collections, aliases, API keys, stopword sets and search presets of a [Typesense](https://typesense.org) server into a warehouse, through Typesense's API. It reads how the server is set up, not the documents in the collections. It works with your own server and with Typesense Cloud.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Typesense's API documentation, in the shape it documents. This source has **not been run against a real Typesense account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-typesense-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Typesense**, and fill in the form.

## Signing in

**Server address**: such as `http://localhost:8108` for your own server, or `https://xxx.a1.typesense.net` for a Typesense Cloud cluster. Studio must be able to reach it.

**Admin API key**: the bootstrap admin key, or a key whose actions include reading collections, aliases, keys, stopwords and presets.

**Test source** lists the collections. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | Such as http://localhost:8108, or https://xxx.a1.typesense.net for a Typesense Cloud cluster. |
| Admin API key | required | Kept in Studio's keystore. The bootstrap admin key, or a key with collections, aliases, keys, stopwords and presets read actions. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `collections` | `name` |  | Collections, their document counts and fields |
| `aliases` | `name` |  | Aliases and the collection each points to |
| `keys` | `id` |  | API keys with their actions and collections (Typesense shows only the first characters of a key) |
| `stopwords` | `id` |  | Stopword sets (Typesense 0.27 and later) |
| `presets` | `name` |  | Saved search presets (Typesense 0.25 and later) |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
