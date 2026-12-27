# Inlet source: Helpjuice

Reads the articles, categories and users of a [Helpjuice](https://helpjuice.com/) knowledge base into a warehouse, through its API v3.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Helpjuice's API documentation, in the shape it documents. This source has **not been run against a real Helpjuice account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-helpjuice-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Helpjuice**, and fill in the form.

## Signing in

**API key**: in Helpjuice, **Settings → API Credentials**, turn on **Require token for API?** and copy the key. It is sent in the `Authorization` header, as Helpjuice asks.

**Test source** reads one category. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Account | required | The first part of your Helpjuice address: acme for acme.helpjuice.com. |
| API key | required | Kept in Studio's keystore. A Helpjuice API key: Settings → API Credentials (turn on "Require token for API?"). |
| Start date | none | Read articles updated on or after this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `articles` | `id` | `updated_at` | One row per article, with its body as HTML and as text, whether it is published, its accessibility and views |
| `categories` | `id` |  | One row per category, with its parent and number of published and draft articles |
| `users` | `id` |  | One row per user of the knowledge base, with the role |

Articles are read from the last update read (updated_since; the start date or all of them on the first sync); pick incremental with dedupe on the id. Categories and users are read whole, 100 a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
