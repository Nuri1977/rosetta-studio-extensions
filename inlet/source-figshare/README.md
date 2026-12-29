# Inlet source: Figshare

Reads the public research items (datasets, figures, papers, code and more), collections and projects of a Figshare institution or group, with Figshare's categories and licenses, from [Figshare](https://figshare.com/) into a warehouse, through its API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Figshare's API documentation, in the shape it documents. This source has **not been run against a real Figshare account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-figshare-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Figshare**, and fill in the form.

## Signing in

Reading public items needs no account. Fill in an **Institution ID** or a **Group ID**, so all of Figshare is not read. A **Personal token** is optional and only raises the rate limit; the core waits when it is told to slow down.

**Test source** reads one item.

## Settings

| Field | Default | Notes |
|---|---|---|
| Institution ID | none | The Figshare institution ID whose public items to read (in the institution's portal search address, institution=). |
| Group ID | none | Or a Figshare group ID (a department or lab of an institution). |
| Start date | none | Read items published on or after this day (YYYY-MM-DD). Empty reads the last 365 days. |
| Personal token | none | Kept in Studio's keystore. Optional Figshare personal token (Applications and tokens) for higher rate limits; it is sent in the Authorization header. Public items need none. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `articles` | `id` | `published_date` | Public items of the institution or group, with DOI, type, group and dates |
| `collections` | `id` | `published_date` | Public collections of the institution or group |
| `projects` | `id` | `published_date` | Public projects of the institution or group |
| `categories` | `id` |  | Figshare's subject categories |
| `licenses` | `value` |  | The licenses Figshare offers |

`articles`, `collections` and `projects` read what was published since the last sync day, 100 items a request. Figshare's lists have no change time, so a new version of an item already read is only picked up when the item is published again.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
