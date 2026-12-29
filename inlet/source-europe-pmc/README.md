# Inlet source: Europe PMC

Reads the life science articles and preprints that match a search from [Europe PMC](https://europepmc.org/), with abstracts, journals, keywords, open access status, citation counts, authors with ORCID iDs and affiliations, and the grants that funded them, into a warehouse, through the Europe PMC REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Europe PMC's API documentation, in the shape it documents. This source has **not been run against a real Europe PMC account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-europe-pmc-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Europe PMC**, and fill in the form.

## Signing in

The Europe PMC REST API is open and needs no account or key. Fill in a **Search** in Europe PMC's search syntax, like malaria AND OPEN_ACCESS:y or AFF:"Skopje".

**Test source** runs the search for one record.

## Settings

| Field | Default | Notes |
|---|---|---|
| Search | required | A Europe PMC search, like malaria AND OPEN_ACCESS:y, or AFF:"Skopje", or GRANT_AGENCY:"Wellcome Trust". |
| Start date | none | Read records first indexed on or after this day (YYYY-MM-DD). Empty reads the last 90 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `articles` | `id` | `first_index_date` | Articles and preprints, with IDs (PubMed, PMC, DOI), title, abstract, journal, year, publication types, keywords, MeSH headings, open access, license and citation count |
| `article_authors` | `article_id`, `position` | `first_index_date` | Each author of each article, in order, with ORCID iD and affiliations |
| `article_grants` | `article_id`, `agency`, `grant_id` | `first_index_date` | Each grant that funded an article, with the agency |

Each sync reads the records first indexed since the last sync day, 1,000 a request with Europe PMC's cursor. A record already read that Europe PMC revises later is only read again on a full refresh.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
