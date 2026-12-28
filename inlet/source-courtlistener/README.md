# Inlet source: CourtListener

Reads public legal data from [CourtListener](https://www.courtlistener.com/help/api/rest/), Free Law Project's REST API, into a warehouse: the list of courts, and the dockets, opinion clusters (decisions) and opinions of the courts you choose. Opinion texts are left out; each opinion keeps its download link.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Free Law Project's API documentation, in the shape it documents. This source has **not been run against a real Free Law Project account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-courtlistener-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CourtListener**, and fill in the form.

## Signing in

An API token, from the API page of your CourtListener profile (a free account).

**Test source** asks for the first court you name.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. Your token, from the API page of your CourtListener profile (a free account). |
| Courts | required | Court ids, separated by commas, such as scotus (Supreme Court of the United States) or ca9 (Ninth Circuit). The courts stream lists every id. |
| Start date | none | Read dockets, clusters and opinions changed since this day. Empty starts 30 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `courts` | `id` |  | One row per court: names, citation form, jurisdiction, dates and whether it is in use |
| `dockets` | `id` | `date_modified` | One row per docket of a chosen court: case name, docket number, filing, argument and end dates |
| `clusters` | `id` | `date_modified` | One row per opinion cluster (a decision) of a chosen court: case name, filing day, judges, status and citations |
| `opinions` | `id` | `date_modified` | One row per opinion of a chosen court: cluster, type, author, page count and download link |

dockets, clusters and opinions ask, per court, for what changed since the saved time, oldest first. A free account allows a few thousand requests an hour; a long history of a busy court takes many pages.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
