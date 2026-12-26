# Inlet source: Paperless-ngx

Reads the documents, tags, correspondents, document types and storage paths of a [Paperless-ngx](https://docs.paperless-ngx.com) server into a warehouse, through its REST API (`<your Paperless-ngx>/api`). It reads each document's details, not its file or its full text.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Paperless-ngx's API documentation, in the shape it documents. This source has **not been run against a real Paperless-ngx account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-paperless-ngx-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Paperless-ngx**, and fill in the form.

## Signing in

1. **Paperless-ngx address**: the address you open Paperless-ngx at, such as `https://paperless.example.com`.
2. **API token**: in Paperless-ngx, your profile → **My Profile → API Auth Token**. It is sent as `Authorization: Token <token>`, and the source sees only what your user can see.

**Test source** counts the documents. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Paperless-ngx address | required | The address you open Paperless-ngx at, such as https://paperless.example.com. |
| API token | required | Kept in Studio's keystore. In Paperless-ngx, your profile (My Profile) → API Auth Token → create or copy it. |
| Start date | none | The first sync reads documents changed on or after this day. Leave empty to read them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `documents` | `id` | `modified` | Read on `modified`, oldest first, 100 a page; the text is cut short by the server and not kept |
| `tags` | `id` |  |  |
| `correspondents` | `id` |  |  |
| `document_types` | `id` |  |  |
| `storage_paths` | `id` |  |  |

Documents changed since the last sync are read again; a deleted document stays in the warehouse. Tags, correspondents, document types and storage paths are read whole each time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
