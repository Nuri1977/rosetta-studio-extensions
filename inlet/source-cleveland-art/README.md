# Inlet source: Cleveland Museum of Art

Reads the artworks of the [Cleveland Museum of Art](https://www.clevelandart.org/open-access) with their creators, image links and open access status, the artists and the museum's exhibitions into a warehouse, through its Open Access API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the Cleveland Museum of Art's API documentation, in the shape it documents. This source has **not been run against a real the Cleveland Museum of Art account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-cleveland-art-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Cleveland Museum of Art**, and fill in the form.

## Signing in

The Open Access API is open and needs no account or key. **Search**, **Department**, **Type**, **Open access only** and **With images only** narrow which artworks are read; empty reads the whole collection, about 68,000 artworks.

**Test source** reads one artwork.

## Settings

| Field | Default | Notes |
|---|---|---|
| Search | none | Only artworks that match these words (in title, creator, description and more). Empty reads every artwork. |
| Department | none | Only artworks of one department, like Modern European Painting and Sculpture. |
| Type | none | Only artworks of one type, like Painting, Print or Textile. |
| Open access only | `false` | Only artworks shared under CC0 (free to use). |
| With images only | `false` | Only artworks that have an image. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `artworks` | `id` |  | Artworks, with accession number, dates, type, department, technique, credit line, open access status, web image and creators |
| `creators` | `id` |  | Artists and makers, with nationality and life dates |
| `exhibitions` | `id` |  | The museum's exhibitions, with dates, organizer and venues |

Every stream is read whole on each sync, 1,000 records a request; the API has no filter for changed records.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
