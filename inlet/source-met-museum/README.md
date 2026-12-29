# Inlet source: The Met Collection

Reads [The Metropolitan Museum of Art Collection API](https://metmuseum.github.io/) into a warehouse: its departments, the ids of the objects in the departments you choose (or that match a search), and the record of each object: title, artist, dates, medium, dimensions, credit line, classification, images, gallery and tags.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from The Met's API documentation, in the shape it documents. This source has **not been run against a real The Met account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-met-museum-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → The Met Collection**, and fill in the form.

## Signing in

Nothing: the API is open and needs no key. Its data is open access (CC0) for public domain works; images of other works may be restricted. The API asks for no more than 80 requests a second.

**Test source** reads the departments.

## Settings

| Field | Default | Notes |
|---|---|---|
| Departments | `11` | Department ids, separated by commas, such as 11 (European Paintings). The departments stream has every id. Every object of them is read, one request each. |
| Search | none | Read only the objects that match this search, such as sunflowers, within the departments (or the whole collection when Departments is empty). |
| Only with images | `false` | With a search, read only objects that have images. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `departments` | `department_id` |  | One row per department: id and name |
| `object_ids` | `object_id` |  | One row per object listed in a chosen department or search |
| `objects` | `object_id` |  | One row per object: accession number, title, artist, dates, medium, dimensions, credit line, classification, images, gallery, tags and when it last changed |

objects asks for every listed object, one request each, so a large department takes a while; a search narrows it. An object the API lists but no longer has is skipped.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
