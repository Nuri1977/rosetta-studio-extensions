# Inlet source: GovInfo

Reads the collections of [GovInfo](https://www.govinfo.gov/), the US Government Publishing Office's library of official publications (bills, the Federal Register, the Congressional Record, court opinions and more), the packages of the collections you pick that changed since the last sync, and the packages issued from a day on, into a warehouse, through the [GovInfo API](https://api.govinfo.gov/docs/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from GovInfo's API documentation, in the shape it documents. This source has **not been run against a real GovInfo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-govinfo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → GovInfo**, and fill in the form.

## Signing in

Get a free key at [api.data.gov](https://api.data.gov/signup/) and paste it as **API key** (DEMO_KEY works for a short try). List the **Collections** to read, like BILLS,FR.

**Test source** reads the collection list.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A free api.data.gov key (sign up at api.data.gov). DEMO_KEY works for a try, with low limits. |
| Collections | required | Collection codes separated by commas, like BILLS, FR (Federal Register), CREC, PLAW or USCOURTS. |
| Start date | none | The first day of changes and issue dates to read. Empty starts 30 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `collections` | `collection_code` |  | Every GovInfo collection: code, name, and number of packages and granules |
| `packages` | `package_id` | `last_modified` | Packages of each collection you pick, by change time: package id, collection, title, document class, Congress, issue date and when it last changed |
| `published` | `package_id` | `date_issued` | Packages of the collections you pick, by issue date: the same fields |

Collections are read whole on each sync. Packages are read 100 a request through GovInfo's next-page links; later syncs start at the last saved change time or issue day. Each package's files and details stay on GovInfo, through its package link.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
