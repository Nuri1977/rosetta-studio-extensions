# Inlet source: Zotero

Reads the items (journal articles, books, notes, attachments and every other type), collections, saved searches and tags of a [Zotero](https://www.zotero.org/) user or group library into a warehouse, through the Zotero Web API v3.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Zotero's API documentation, in the shape it documents. This source has **not been run against a real Zotero account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-zotero-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Zotero**, and fill in the form.

## Signing in

On zotero.org, open **Settings → Security → Applications**, note **Your user ID** and **Create new private key** with read access to the library. Pick **Library** user or group and fill in the **Library ID** and **API key**. A public group library needs no key.

**Test source** reads one top collection.

## Settings

| Field | Default | Notes |
|---|---|---|
| Library | `user` | user for your own library, group for a group library. |
| Library ID | required | Your user ID (shown on zotero.org under Settings, Security, Applications) or the group ID (in the group address). |
| API key | none | Kept in Studio's keystore. A Zotero API key with read access to the library (zotero.org, Settings, Security, Create new private key); it is sent in the Zotero-API-Key header. A public group needs none. |
| Trash too | `false` | Also read items in the trash. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `items` | `key` | `version` | Every item, with type, title, creators, abstract, date, publication, DOI, ISBN, tags, collections, parent item, attachment details and dates; data keeps all of the item's fields |
| `collections` | `key` | `version` | Collections, with parent collection and item counts |
| `searches` | `key` | `version` | Saved searches and their conditions |
| `tags` | `tag`, `type` |  | Tags, with their type (0 manual, 1 automatic) and how many items have them |

`items`, `collections` and `searches` read what changed after the last library version seen, 100 a request. An item moved to the trash comes back with deleted true (with **Trash too** on) or stops changing; items deleted for good stay in the warehouse until a full refresh.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
