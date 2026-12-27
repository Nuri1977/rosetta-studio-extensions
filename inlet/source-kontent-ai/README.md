# Inlet source: Kontent.ai

Reads the published content items, content types, taxonomies and languages of a [Kontent.ai](https://kontent.ai) environment into a warehouse, through Kontent.ai's Delivery API. Each item's elements are kept whole as JSON.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Kontent.ai's API documentation, in the shape it documents. This source has **not been run against a real Kontent.ai account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kontent-ai-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Kontent.ai**, and fill in the form.

## Signing in

**Environment ID**: from **Environment settings → General**. **Delivery API key**: only when secure access is on for the Delivery API; make one in **Project settings → API keys**. It is sent as a bearer token. Leave it empty for open published content.

**Test source** reads one language. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Environment ID | required | The ID of the environment, from Environment settings → General in Kontent.ai. |
| Delivery API key | none | Kept in Studio's keystore. Only when secure access is on for the Delivery API: a Delivery API key from Project settings → API keys. Leave empty for an environment whose published content is open. |
| Language | none | The codename of the language to read items in, such as en-US. Leave empty for the default language. |
| Start date | none | Read items changed from this date on in the first sync, such as 2026-01-01. Leave empty for every item. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `items` | `id`, `language` | `last_modified` | Published content items in the chosen language, one row per item and language, with their elements as JSON |
| `types` | `id` |  | Every content type, with its elements as JSON |
| `taxonomies` | `id` |  | Every taxonomy group, with its terms as JSON |
| `languages` | `id` |  | Every language of the environment |

Items are read from the newest change seen, oldest first, with the Delivery API's `system.last_modified[gt]` filter. Types, taxonomies and languages are read whole on each sync. Only published content is read; drafts need the Preview API, which this source does not use.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
