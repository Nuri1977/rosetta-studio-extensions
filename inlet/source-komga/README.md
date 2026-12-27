# Inlet source: Komga

Reads the libraries, series, books, collections and read lists of a [Komga](https://komga.org) comics and ebook server into a warehouse, through Komga's REST API. Read progress is the progress of the user the API key belongs to. Komga usually runs on your own machine or network, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Komga's API documentation, in the shape it documents. This source has **not been run against a real Komga account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-komga-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Komga**, and fill in the form.

## Signing in

**Server address**: the address you open Komga at, such as `http://192.168.1.10:25600`. Studio must be able to reach it.

**API key**: in Komga, **Account Settings → API Keys → Generate API key** (Komga 1.14 or later). The key sees the libraries its user can see.

**Test source** reads the user the key belongs to. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address you open Komga at, such as http://192.168.1.10:25600. |
| API key | required | Kept in Studio's keystore. In Komga, Account Settings → API Keys → Generate API key (Komga 1.14 or later). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `libraries` | `id` |  | Libraries and their folders |
| `series` | `id` |  | Series, with book and read counts and their metadata |
| `books` | `id` |  | Books, with file size, page count, metadata and the key user's read progress |
| `collections` | `id` |  | Collections of series |
| `read_lists` | `id` |  | Read lists of books |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
