# Inlet source: Crossref

Reads one member's registered works, its profile and its DOI prefixes from [Crossref](https://www.crossref.org/), the DOI registry for scholarly publishing, into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Crossref's API documentation, in the shape it documents. This source has **not been run against a real Crossref account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-crossref-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Crossref**, and fill in the form.

## Signing in

Crossref's REST API needs no account. Fill in the publisher's **Member ID** (find it at api.crossref.org/members?query=name). An **Email** is sent as `mailto`, which Crossref asks for and serves more reliably; a **Metadata Plus token**, for subscribers, is sent in the `Crossref-Plus-API-Token` header and kept in Studio's keystore.

**Test source** reads the member's profile.

## Settings

| Field | Default | Notes |
|---|---|---|
| Member ID | required | The Crossref member ID of the publisher, a number like 78 (search it at api.crossref.org/members?query=name). |
| Email | none | Optional. Sent as mailto, which puts the requests in Crossref's "polite pool". |
| Metadata Plus token | none | Kept in Studio's keystore. Optional. A Crossref Metadata Plus API token, sent in the Crossref-Plus-API-Token header. |
| Start date | none | Read works indexed on or after this day (YYYY-MM-DD). Empty reads the last 90 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `works` | `doi` | `indexed` | Works the member registered, with title, journal, dates, counts, authors, licences and funders (authors and the rest as JSON) |
| `member` | `id` |  | One row: the member's name, DOI counts and metadata coverage |
| `prefixes` | `value` |  | The member's DOI prefixes |

`works` reads only works indexed since the last sync, going back a day each time (Crossref filters by whole days); `member` and `prefixes` are read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
