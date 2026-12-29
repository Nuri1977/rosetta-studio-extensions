# Inlet source: Open Library

Reads book data from [Open Library](https://openlibrary.org/) into a warehouse: the works that match a search, the works of the subjects you name, today's trending works, and every change made to the catalog day by day.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Open Library's API documentation, in the shape it documents. This source has **not been run against a real Open Library account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-open-library-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Open Library**, and fill in the form.

## Signing in

Nothing: the Open Library API needs no key. The source names itself in its User-Agent header, as Open Library asks of programs that read it.

**Test source** reads today's top trending work.

## Settings

| Field | Default | Notes |
|---|---|---|
| Search | none | Words to search books for, as on openlibrary.org (such as dune or author:"Ursula K. Le Guin"). Empty leaves out the search_works stream. |
| Subjects | `science_fiction` | Subject names separated by commas, as in openlibrary.org/subjects/<name> (such as science_fiction or history). Empty reads no subject works. |
| Recent changes start date | none | The first day of catalog changes to read. Empty starts 7 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `search_works` | `key` |  | One row per work that matches the search (left out when the search is empty) |
| `subject_works` | `subject_name`, `key` |  | One row per subject named in the settings and work |
| `trending_daily` | `key` |  | One row per work trending today |
| `recent_changes` | `id` | `timestamp` | One row per catalog change: what kind, when, by whom and which records |

Recent changes are read a day at a time from the saved change's day, and changes older than the saved time are left out. Search results, subject works and trending works give the lists as they are now.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
