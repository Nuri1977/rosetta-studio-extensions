# Inlet source: DEV Community

Reads a writer's own corner of [DEV](https://dev.to/) (or any community that runs on Forem) into a warehouse: every article with its views, reactions and comments counts, the followers, and the reading list.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from DEV (Forem)'s API documentation, in the shape it documents. This source has **not been run against a real DEV (Forem) account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-devto-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → DEV Community**, and fill in the form.

## Signing in

An **API key**, sent in the api-key header, made on dev.to under Settings → Extensions → DEV Community API Keys. It reads as the user who made it. **Community address** points the source at another Forem community.

**Test source** reads the signed-in user.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A DEV API key: dev.to/settings/extensions → DEV Community API Keys → Generate API Key. |
| Community address | `https://dev.to` | The address of the Forem community; dev.to for DEV. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `user` | `id` |  | The signed-in user's profile |
| `articles` | `id` |  | Your articles, published and drafts, with page views, reactions, comments count, tags and the Markdown body |
| `followers` | `id` |  | One row per follower, with when they followed |
| `reading_list` | `id` |  | Articles saved to the reading list, with their status |

Every stream is read whole on each sync, 100 a page. page_views_count is the article's total views at the time of the sync, so snapshots over time show its growth.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
