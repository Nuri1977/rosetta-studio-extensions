# Inlet source: DocuSeal

Reads the templates, submissions and submitters of a [DocuSeal](https://www.docuseal.com) document signing account into a warehouse, through DocuSeal's API. It works with the cloud (global or EU) and with an open-source DocuSeal server you run yourself. It only reads: it never sends or signs anything.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from DocuSeal's API documentation, in the shape it documents. This source has **not been run against a real DocuSeal account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-docuseal-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → DocuSeal**, and fill in the form.

## Signing in

**API address**: `https://api.docuseal.com` for the cloud, `https://api.docuseal.eu` for the EU cloud, or your own server's address followed by `/api`.

**API key**: the key from **Settings → API** in DocuSeal, sent in the `X-Auth-Token` header.

**Test source** reads one template. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API address | `https://api.docuseal.com` | https://api.docuseal.com (cloud), https://api.docuseal.eu (EU cloud), or your own server's address followed by /api, such as https://docuseal.example.com/api. |
| API key | required | Kept in Studio's keystore. The API key from Settings → API in DocuSeal. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `templates` | `id` |  | Templates that are not archived, with their fields and documents as JSON |
| `submissions` | `id` |  | Every submission, with its status and template |
| `submitters` | `id` |  | One row per person asked to fill in or sign, with when it was sent, opened and completed |

Every stream is read whole on each sync, newest first.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
