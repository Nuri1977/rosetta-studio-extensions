# Inlet source: V&A Collections

Reads museum objects matching a search, with their maker, date, place, gallery location and image addresses, the objects you choose in full, and the search's facet counts, from the [Victoria and Albert Museum](https://www.vam.ac.uk/collections) Collections API into a warehouse.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from V&A's API documentation, in the shape it documents. This source has **not been run against a real V&A account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-vam-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → V&A Collections**, and fill in the form.

## Signing in

The V&A Collections API needs no account or key. Fill in a **Search**, an **Object type** or a **Maker**, so the whole collection (over a million records) is not read, and, if you like, **System numbers** of objects to read in full. Object data is open; check the V&A's terms before reusing images.

**Test source** counts the objects that match.

## Settings

| Field | Default | Notes |
|---|---|---|
| Search | none | Search words for the objects, like teapot. |
| Object type | none | Only objects of this type, like Poster or Teapot. |
| Maker | none | Only objects by this maker (a person or organization), like William Morris. |
| Made from year | none | Only objects made in or after this year. |
| Made until year | none | Only objects made in or before this year. |
| Only with images | `false` | Only objects that have an image. |
| System numbers | none | Objects to read in full in object_details (the O number in a collections.vam.ac.uk/item/ address, like O1234), separated by commas. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `objects` | `system_number` |  | Objects matching the search, with maker, date, place, gallery location and image addresses |
| `object_details` | `system_number` |  | The chosen objects in full: titles, descriptions, makers, materials, dates, places and dimensions |
| `facets` | `facet`, `id` |  | How many matching objects fall under each object type, place, maker, material and other facet terms |

`objects` is read whole on each sync, 100 objects a request. The API may stop deep paging of very large searches, so narrow the search when it matches many thousands of objects.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
