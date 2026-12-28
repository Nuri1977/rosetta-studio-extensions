# Inlet source: Pexels

Reads curated photos, a photo search of your choice, popular videos, featured collections and your own collections from [Pexels](https://www.pexels.com/) into a warehouse, through its API. It reads the details of each item and its links, not the image or video files.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Pexels's API documentation, in the shape it documents. This source has **not been run against a real Pexels account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-pexels-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Pexels**, and fill in the form.

## Signing in

Sign in at pexels.com, open **pexels.com/api** and ask for an **API key**, then paste it in. It is sent in the `Authorization` header as it is. Pexels allows 200 requests an hour and 20,000 a month by default; the core waits when it is told to slow down.

**Test source** reads one curated photo.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your Pexels API key (pexels.com/api, after you sign in). Sent in the Authorization header. |
| Photo search | none | Words to search photos for, like ocean or city at night. Empty leaves out the search_photos stream. |
| Search locale | `en-US` | The language of the search words, like en-US or de-DE. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `curated_photos` | `id` |  | Photos the Pexels team picked, with photographer and image links |
| `search_photos` | `id` |  | Photos found for the Photo search words; left out when the search is empty |
| `popular_videos` | `id` |  | Popular videos, with their maker and the file links |
| `featured_collections` | `id` |  | Collections Pexels features |
| `my_collections` | `id` |  | Your own collections |

Every stream is read whole, 80 items a request. Pexels asks apps to credit the photographer and Pexels when they show a photo.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
