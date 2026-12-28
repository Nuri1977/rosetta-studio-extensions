# Inlet source: GDELT DOC API

Reads worldwide online news coverage from the [GDELT Project](https://blog.gdeltproject.org/gdelt-doc-2-0-api-debuts/)'s DOC 2.0 API into a warehouse: the articles matching your search with their title, site, language, source country and when GDELT saw them, how much of all news coverage matched over time, and the average tone of that coverage over time.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the GDELT Project's API documentation, in the shape it documents. This source has **not been run against a real the GDELT Project account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gdelt-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → GDELT DOC API**, and fill in the form.

## Signing in

Nothing: the DOC API is public and needs no key.

**Test source** runs the search over the last day.

## Settings

| Field | Default | Notes |
|---|---|---|
| Search | required | A GDELT search, such as "climate change" sourcelang:english, or domain:example.com. Words of three letters or fewer need quotes around a phrase. |
| Start date | none | The first day to read. Empty starts 7 days ago. GDELT keeps the last three months. |
| Window hours | `6` | How many hours each request covers. GDELT answers at most 250 articles a request, so a busy search needs a short window. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `articles` | `url` | `seen_at` | One row per article: link, title, site, language, source country, image and when GDELT saw it |
| `volume_timeline` | `series`, `date` | `date` | One row per point of the volume chart: the share of all monitored articles that matched |
| `tone_timeline` | `series`, `date` | `date` | One row per point of the tone chart: the average tone of the matching articles |

Each stream reads from the saved time to now in windows of the chosen hours, and GDELT answers at most 250 articles a request, so shorten the window for a busy search. GDELT keeps the last three months and asks for no more than one request every five seconds; its slow-down answer is retried. A search GDELT cannot run (too short a phrase, for example) stops the sync with GDELT's text.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
