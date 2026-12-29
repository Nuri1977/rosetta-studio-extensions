# Inlet source: ROR

Reads research organizations (universities, institutes, funders, hospitals, companies and more) from the [Research Organization Registry](https://ror.org/) with their names, places, links, identifiers such as GRID, ISNI and Wikidata, and their parent, child and related organizations, into a warehouse, through the ROR REST API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ROR's API documentation, in the shape it documents. This source has **not been run against a real ROR account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ror-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ROR**, and fill in the form.

## Signing in

The ROR API is open and needs no account. Fill in **Countries** or a **Search**: ROR answers at most 10,000 organizations a query. A **Client ID**, free from ROR, raises the rate limit; the core waits when it is told to slow down.

**Test source** reads the first page.

## Settings

| Field | Default | Notes |
|---|---|---|
| Countries | none | Two-letter country codes, separated by commas, like MK,AL. |
| Types | none | Organization types, separated by commas: education, funder, healthcare, company, archive, nonprofit, government, facility or other. Empty reads all types. |
| Search | none | Only organizations whose names match these words. |
| Inactive too | `false` | Also read organizations that are inactive or withdrawn. |
| Client ID | none | Kept in Studio's keystore. Optional ROR client ID (free, from the ROR website) for a higher rate limit; it is sent in the Client-Id header. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `id` |  | Organizations with their display name, all names, types, status, founding year, country, city, website, domains and record dates |
| `relationships` | `organization_id`, `related_id`, `type` |  | Parent, child, related, predecessor and successor organizations |
| `external_ids` | `organization_id`, `type` |  | Each organization's GRID, ISNI, Wikidata and funder IDs |

Every stream is read whole on each sync, 20 organizations a request (ROR's page size). Only active organizations are read unless **Inactive too** is on.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
