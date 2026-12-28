# Inlet source: Smithsonian Open Access

Reads collection data from [Smithsonian Open Access](https://www.si.edu/openaccess) into a warehouse: the museum objects that match your search with title, museum, dates, topics, places and images, the object counts of each Smithsonian museum and archive, and the lists of index terms you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Smithsonian Open Access's API documentation, in the shape it documents. This source has **not been run against a real Smithsonian Open Access account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-smithsonian-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Smithsonian Open Access**, and fill in the form.

## Signing in

An **api.data.gov key**, sent as the api_key query parameter. The key allows about 1,000 calls an hour.

**Test source** counts the objects that match the search.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your api.data.gov key, which the Smithsonian Open Access API takes. |
| Search | required | What to read, in the API's search words (such as quilt, unit_code:NASM or topic:Aviation). The collections hold millions of objects, so keep it narrow. |
| Category | `all` | Search only one of the Smithsonian's three broad categories, or all of them. |
| Term lists | `unit_code,object_type` | Index term lists to read, separated by commas: culture, data_source, date, object_type, online_media_type, place, topic or unit_code. Empty reads none. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `objects` | `id` |  | One row per object that matches the search, with its index terms, media and text fields |
| `unit_stats` | `unit` |  | One row per Smithsonian museum or archive, with its object counts |
| `terms` | `category`, `term` |  | One row per term list named in the settings and term |

Objects are read 1,000 a call; the collections hold millions of objects, so keep the search narrow (a museum with unit_code:, a type with object_type:, or words). Each sync reads every matching object again.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
