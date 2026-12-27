# Inlet source: imgix

Reads an [imgix](https://www.imgix.com/) account into a warehouse: its sources (where images come from and how they are deployed) and the Asset Manager catalog of each source, with file sizes, dimensions, media kind, tags, categories and custom fields.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from imgix's API documentation, in the shape it documents. This source has **not been run against a real imgix account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-imgix-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → imgix**, and fill in the form.

## Signing in

An **API key** sent as a bearer token. Make one in the imgix dashboard under API keys, with the Sources and Asset Browse permissions.

**Test source** reads one source.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An imgix API key with the Sources and Asset Browse permissions: Dashboard → API keys → Generate key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `sources` | `id` |  | Sources, with whether they are enabled, when they were deployed, and the deployment type (s3, gcs, webfolder, webproxy and so on) |
| `assets` | `id` |  | Assets of each source from the Asset Manager: origin path, content type, media kind, file size (bytes), width and height, tags, categories, custom fields and content warnings |

Sources are read 100 a page; assets are read per source, 500 a page, by following the cursor imgix returns. Both are read whole on each sync. Only assets the Asset Manager has indexed are listed.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
