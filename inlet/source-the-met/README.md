# Inlet source: The Met Collection

Reads artworks with their artist, date, medium, dimensions, credit line and image addresses, the results of a search, and the departments from [The Metropolitan Museum of Art](https://www.metmuseum.org/) Collection API into a warehouse.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from The Met's API documentation, in the shape it documents. This source has **not been run against a real The Met account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-the-met-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → The Met Collection**, and fill in the form.

## Signing in

The Met Collection API needs no account or key. Choose **Department IDs** to read fewer objects and, if you like, **Search** words. The Met asks for at most 80 requests a second; the core waits when it is told to slow down. Object data is open (CC0); images marked public domain are too.

**Test source** reads the department list.

## Settings

| Field | Default | Notes |
|---|---|---|
| Department IDs | none | Only objects of these departments (the departments stream lists them), separated by commas, like 11,21. Empty reads every department. |
| Search | none | Optional search words for the search_results stream, like sunflowers. |
| Start date | none | Read objects whose record changed on or after this day (YYYY-MM-DD). Empty reads the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `departments` | `department_id` |  | The museum's departments |
| `objects` | `object_id` | `metadata_date` | Objects whose record changed since the last sync, in the chosen departments, one request per object |
| `search_results` | `object_id` |  | Objects matching the search words, one request per object |

The API lists object IDs and gives each object at its own address, so `objects` and `search_results` make one request per object. The Met updates many records at once now and then, so a sync after such a day can read thousands of objects.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
