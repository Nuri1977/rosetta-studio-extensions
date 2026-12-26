# Inlet source: Dub

Reads the short links, domains and tags of a [Dub](https://dub.co) workspace into a warehouse, through the Dub API (`https://api.dub.co`), with a workspace API key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Dub's API documentation, in the shape it documents. This source has **not been run against a real Dub account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-dub-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Dub**, and fill in the form.

## Signing in

1. **API key**: in Dub, workspace **Settings → API Keys**, create a key with read access to links, domains and tags. It starts with `dub_` and is sent as `Authorization: Bearer <key>`.

**Test source** asks for one domain (`GET /domains?pageSize=1`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Dub, workspace Settings → API Keys: create a key with read access to links, domains and tags (it starts with dub_). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `links` | `id` |  | Every short link of the workspace, archived ones too, with its click, lead and sale counts |
| `domains` | `id` |  | Every domain of the workspace |
| `tags` | `id` |  | Every tag |

Pages come 100 records at a time. The API has no filter for what changed, so every stream is read whole on each sync; click counts change all the time anyway. Click events and analytics are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
