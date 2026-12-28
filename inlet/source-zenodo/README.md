# Inlet source: Zenodo

Reads research records (datasets, software, papers) found by a search or in a community, with their files and download statistics, the community itself and your own uploads from [Zenodo](https://zenodo.org/) into a warehouse, through its REST API. It reads the details and file links, not the files.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Zenodo's API documentation, in the shape it documents. This source has **not been run against a real Zenodo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-zenodo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Zenodo**, and fill in the form.

## Signing in

Public records need no account: fill in a **Search**, a **Community**, or both. To add your own uploads, drafts included, make a **Personal access token** on zenodo.org (Applications → Personal access tokens) with the `deposit:write` scope and paste it in; it is sent as a Bearer token. Zenodo allows about 60 requests a minute without a token; the core waits when it is told to slow down.

**Test source** reads one record, or one of your uploads when there is a token.

## Settings

| Field | Default | Notes |
|---|---|---|
| Search | none | A Zenodo search, like climate model or creators.name:"Doe, Jane". Fill in this, a community, or both. |
| Community | none | A community's short name, the part after zenodo.org/communities/, like zenodo. Reads only its records. |
| Personal access token | none | Kept in Studio's keystore. Optional. A token from zenodo.org (Applications → Personal access tokens) with the deposit:write scope adds your own uploads, drafts included. |
| Start date | none | Read records updated on or after this day (YYYY-MM-DD). Empty reads the last 365 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `records` | `id` | `updated` | Records found by the search or in the community, with creators, license and download statistics |
| `record_files` | `record_id`, `key` | `updated` | The files of those records, with size, checksum and download link |
| `community` | `id` |  | The chosen community; left out when there is none |
| `my_depositions` | `id` |  | Your own uploads, drafts included; left out without a token |

`records` and `record_files` ask for records updated since the last update time they saw, oldest first, 25 a request. Zenodo returns at most 10,000 records for one search, so keep the search or the start date narrow enough.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
