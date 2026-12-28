# Inlet source: Harvard Art Museums

Reads open collection data from the [Harvard Art Museums API](https://github.com/harvardartmuseums/api-docs) into a warehouse: collection objects (title, date, culture, classification, medium, people, image link, page views), the people linked to them, exhibitions and galleries.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Harvard Art Museums's API documentation, in the shape it documents. This source has **not been run against a real Harvard Art Museums account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-harvard-art-museums-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Harvard Art Museums**, and fill in the form.

## Signing in

A free **API key** from the Harvard Art Museums, sent in the apikey query parameter.

**Test source** reads one object.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A free API key from the Harvard Art Museums (request one on harvardartmuseums.org/collections/api); it looks like 00000000-0000-0000-0000-000000000000. |
| Classification | none | Only objects of these classifications, separated by \|, such as Paintings\|Drawings. Empty reads every object. |
| Start date | none | Only objects and people changed on or after this day on the first sync. Empty reads all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `objects` | `objectid` | `lastupdate` | One row per collection object, with the names of its people as JSON |
| `people` | `personid` | `lastupdate` | One row per person (artist, maker, donor and so on) |
| `exhibitions` | `id` |  | One row per exhibition, with its venues as JSON |
| `galleries` | `id` |  | One row per gallery |

Objects and people are read from the saved day of their last change on (that day again). The API pages 100 records at a time; its search engine may stop very deep paging, so for a first read of the whole collection set a classification or a start date. The museums ask for no more than 2,500 requests a day.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
