# Inlet source: Beamer

Reads the changelog posts, the feature requests and the NPS answers of a [Beamer](https://www.getbeamer.com/) account into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Beamer's API documentation, in the shape it documents. This source has **not been run against a real Beamer account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-beamer-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Beamer**, and fill in the form.

## Signing in

**API key**: in Beamer, open **Settings**, then **API**, and make a key with read access. It is sent in the `Beamer-Api-Key` header.

**Test source** calls the API's ping. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from Beamer (Settings, API), with read access. Sent in the Beamer-Api-Key header. |
| Start date | none | Read NPS answers given since this day (YYYY-MM-DD). Empty for two years back. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `posts` | `id` |  | Changelog posts, archived and expired ones too, with views, clicks and reactions; title and content in the first language |
| `feature_requests` | `id` |  | Feature requests with status, votes and who asked |
| `nps_responses` | `id` | `date` | NPS scores and feedback, by their date |

Posts and feature requests are read whole each sync, so new views, votes and status changes are picked up. Each post and request keeps its first translation in columns; `translations` holds them all.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
