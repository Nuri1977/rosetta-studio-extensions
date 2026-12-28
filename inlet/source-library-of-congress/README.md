# Inlet source: Library of Congress

Reads catalog records from the [Library of Congress](https://www.loc.gov/) into a warehouse through the loc.gov JSON API: the items a search finds, or that a digital collection holds (title, date, subjects, contributors, formats, languages, places, whether it is digitized), and the list of the library's digital collections.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the Library of Congress's API documentation, in the shape it documents. This source has **not been run against a real the Library of Congress account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-library-of-congress-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Library of Congress**, and fill in the form.

## Signing in

Nothing: the loc.gov API is public and needs no key. The library limits how often it can be called and may block a client for an hour after too many requests, so keep searches narrow.

**Test source** runs the search once, so an unknown collection or format shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Search words | none | Items whose record matches these words, such as baseball cards. With a collection, searches inside it. |
| Collection | none | Optional. The collection's name in its address at loc.gov/collections/<name>/, such as civil-war-maps. |
| Format | none | Optional. Only one kind of item: photos, maps, audio, books, manuscripts, newspapers, film-and-videos, notated-music, web-archives or legislation. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `items` | `id` |  | One row per item found: id (its loc.gov address), title, date, description, subjects, contributors, original and online formats, languages, places, collections it is part of, digitized, access restricted, shelf id, images and address |
| `collections` | `id` |  | One row per digital collection: title, dates, description, subjects, how many items it holds, images and address |

Give a collection to read the items it holds, search words to search all of loc.gov (or inside the collection), and a format to read only one kind of item. Lists of words, such as subjects, are kept as JSON. A big search can have hundreds of thousands of items; they are read 100 at a time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
