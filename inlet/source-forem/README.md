# Inlet source: Forem (DEV)

Reads your own articles (published or not), the comments on your published ones, your followers and your reading list on [DEV](https://dev.to) or another [Forem](https://forem.com) community into a warehouse, through the Forem API v1 (`<community>/api`). It reads only what belongs to the key's user, not the whole community.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from DEV's API documentation, in the shape it documents. This source has **not been run against a real DEV account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-forem-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Forem (DEV)**, and fill in the form.

## Signing in

1. **API key**: on DEV, **Settings → Extensions → DEV Community API Keys → Generate API Key**. It is sent in the `api-key` header.
2. **Community address**: leave `https://dev.to` for DEV, or give the address of another Forem community.

**Test source** shows the key's user name. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. On DEV, Settings → Extensions → DEV Community API Keys → Generate API Key. |
| Community address | `https://dev.to` | https://dev.to for DEV, or the address of another Forem community. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `articles` | `id` |  | Your articles, published or not, with views and reactions |
| `comments` | `id_code` |  | The top-level comments on each published article that has any, with the replies under them kept whole in `children` |
| `followers` | `id` |  |  |
| `reading_list` | `id` |  | The articles you saved |

The Forem API has no filter for changed records, so every stream is read whole each time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
