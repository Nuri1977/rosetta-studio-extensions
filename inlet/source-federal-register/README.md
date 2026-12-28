# Inlet source: Federal Register

Reads rules, proposed rules, notices and presidential documents with their agencies, dockets, dates and links, the agencies list and the documents on public inspection today from the [Federal Register](https://www.federalregister.gov/), the daily journal of the U.S. government, into a warehouse, through its public API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Federal Register's API documentation, in the shape it documents. This source has **not been run against a real Federal Register account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-federal-register-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Federal Register**, and fill in the form.

## Signing in

The Federal Register API needs no account or key. Narrow the read with **Agencies** and **Document types**, or leave them empty to read everything published since the start date (about a hundred documents a working day).

**Test source** counts the documents that match.

## Settings

| Field | Default | Notes |
|---|---|---|
| Agencies | none | Agency short names (the part after federalregister.gov/agencies/), separated by commas, like environmental-protection-agency. Empty reads every agency. |
| Document types | none | Any of RULE, PRORULE, NOTICE and PRESDOCU, separated by commas. Empty reads every type. |
| Start date | none | Read documents published on or after this day (YYYY-MM-DD). Empty reads the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `documents` | `document_number` | `publication_date` | Published documents, with type, action, dates, citation, pages, dockets and agencies |
| `agencies` | `id` |  | Every agency, with its short name and parent |
| `public_inspection_current` | `document_number` |  | Documents on public inspection now, filed before they are published |

`documents` reads 30 days at a time, 1,000 documents a request, from the last publication day it saw. The Federal Register returns at most 10,000 documents for one search, which 30 days stays under.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
