# Inlet source: Meilisearch

Reads the indexes, index stats, tasks and API keys of a [Meilisearch](https://www.meilisearch.com) instance into a warehouse, through Meilisearch's API. It reads how the instance is used, not the documents in the indexes. It works with your own instance and with Meilisearch Cloud.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Meilisearch's API documentation, in the shape it documents. This source has **not been run against a real Meilisearch account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-meilisearch-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Meilisearch**, and fill in the form.

## Signing in

**Instance address**: such as `http://localhost:7700` for your own instance, or the address of a Meilisearch Cloud project. Studio must be able to reach it.

**API key**: the default admin API key, or the master key. A key with fewer actions reads only what it allows (listing keys needs `keys.get`).

**Test source** reads the version. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Instance address | required | Such as http://localhost:7700, or the address of a Meilisearch Cloud project. |
| API key | required | Kept in Studio's keystore. The default admin API key (or the master key) of the instance. A key with fewer actions can read only what it allows. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `indexes` | `uid` |  | Indexes and their primary keys |
| `index_stats` | `index_uid` |  | Document counts, sizes and field distribution of each index, read one index at a time |
| `tasks` | `uid` | `enqueued_at` | Indexing and settings tasks with status and duration; later syncs read again from a day before the last one saved |
| `keys` | `uid` |  | API keys with their actions and indexes (the key itself is not kept) |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
