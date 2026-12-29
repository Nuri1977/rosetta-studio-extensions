# Inlet source: Art Institute of Chicago

Reads artworks with their artist, date, medium, department and gallery, the artists, and the exhibitions from the [Art Institute of Chicago](https://www.artic.edu/)'s public collection into a warehouse, through its API. It reads the details and image IDs, not the images.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Art Institute of Chicago's API documentation, in the shape it documents. This source has **not been run against a real Art Institute of Chicago account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-art-institute-of-chicago-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Art Institute of Chicago**, and fill in the form.

## Signing in

The museum's API needs no account or key. It asks regular users to send a contact in the `AIC-User-Agent` header; fill in **Contact** to send yours, or leave it empty to send only Rosetta Inlet. The API allows 60 requests a minute; the core waits when it is told to slow down.

**Test source** reads one artwork.

## Settings

| Field | Default | Notes |
|---|---|---|
| Contact | none | Optional. A name or email the museum may reach you at, sent in the AIC-User-Agent header as it asks of regular users. |
| Public domain only | `false` | Read only artworks in the public domain. |
| Start date | none | Read artworks updated on or after this day (YYYY-MM-DD). Empty reads the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `artworks` | `id` | `updated_at` | Artworks updated since the start, with artist, dates, medium, department, gallery and public domain flag |
| `artists` | `id` |  | Artists, with birth and death years |
| `exhibitions` | `id` |  | Exhibitions, with dates, gallery and the artworks shown |

`artworks` searches a week of updates at a time, oldest first, 100 a request; the museum's search returns at most 10,000 results for one search. `artists` (over 10,000) and `exhibitions` are read whole. Images are served from the museum's IIIF server by image ID.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
