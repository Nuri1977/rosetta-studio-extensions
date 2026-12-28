# Inlet source: Documenso

Reads the documents, their recipients and the templates of a [Documenso](https://documenso.com/) account (Cloud or self-hosted) into a warehouse, through its public REST API (v1).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Documenso's API documentation, in the shape it documents. This source has **not been run against a real Documenso account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-documenso-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Documenso**, and fill in the form.

## Signing in

**API token**: in Documenso, **Settings → API Tokens → Create token**. A token made under a team reads that team's documents. It is sent in the `Authorization` header as Documenso asks.

**Address**: leave empty for Documenso Cloud; for a self-hosted Documenso, its address.

**Test source** lists one document. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Documenso API token: Settings → API Tokens → Create token (a team token reads that team's documents). |
| Address | none | Leave empty for Documenso Cloud (https://app.documenso.com); for a self-hosted Documenso, its address, such as https://sign.example.com. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `documents` | `id` |  | Documents, with their status and when they were completed |
| `document_recipients` | `id` |  | The recipients of each document, with their role and signing status (one request per document) |
| `templates` | `id` |  | Templates |

Every stream is read whole on each sync (the API has no change filter), so pick full refresh with overwrite. Signed files themselves are not downloaded.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
