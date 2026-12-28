# Inlet source: Europeana

Reads open cultural heritage data from [Europeana](https://www.europeana.eu/) into a warehouse: the records (artworks, books, photos, recordings) that match a search, with title, creator, provider, country, year, rights and links, and how many records each provider, country, type, rights statement and language has.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Europeana's API documentation, in the shape it documents. This source has **not been run against a real Europeana account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-europeana-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Europeana**, and fill in the form.

## Signing in

A free personal **API key** from pro.europeana.eu, sent in the wskey query parameter.

**Test source** runs the search once.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A free personal API key from pro.europeana.eu (Get your API key). |
| Search | required | Words the records must match, in Europeana search syntax; * matches every record (tens of millions, so narrow it). |
| Type | none | Only records of this type. Empty reads every type. |
| Start date | none | Only records updated on or after this day on the first sync. Empty reads all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `items` | `id` | `timestamp_update` | One row per record that matches the search; Europeana's lists are kept as their first value |
| `facet_counts` | `facet`, `label` |  | One row per facet and value: how many matching records each data provider, country, type, rights statement and language has |

Records are read from the saved update time on, oldest first. Changing the search starts from the saved time too, so run a full refresh after changing it.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
