# Inlet source: NCBI E-utilities

Reads the records found by an Entrez search, like a [PubMed](https://pubmed.ncbi.nlm.nih.gov/) search, by the day they entered the database, with title, authors, journal, publication dates, DOI and PMC ID, plus the description and search fields of the database you pick, into a warehouse, through [NCBI E-utilities](https://www.ncbi.nlm.nih.gov/books/NBK25501/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NCBI's API documentation, in the shape it documents. This source has **not been run against a real NCBI account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ncbi-eutils-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NCBI E-utilities**, and fill in the form.

## Signing in

E-utilities needs no account. Write the **Search** as you would in PubMed, like crispr[tiab]. NCBI asks tools for a contact address, so fill in **Your email**; with an **API key** from your NCBI account settings you can make 10 requests a second instead of 3.

**Test source** reads the database's description.

## Settings

| Field | Default | Notes |
|---|---|---|
| Search | required | An Entrez search, as you would type it in PubMed, like crispr[tiab] or "machine learning"[MeSH] AND review[pt]. |
| Database | `pubmed` | The Entrez database to search, like pubmed or pmc. The record columns follow PubMed; the whole summary is kept in the document column for any database. |
| Start date | none | The first day records entered the database to read. Empty starts 30 days ago. |
| Your email | none | Optional. NCBI asks tools to send a contact address so it can reach you before blocking heavy use. |
| API key | none | Kept in Studio's keystore. Optional. An NCBI API key (from your NCBI account settings) raises the limit from 3 to 10 requests a second. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `records` | `db`, `uid` | `entrez_date` | One row per record found: ID, title, journal, publication and entry dates, volume, issue, pages, DOI, PMC ID, authors, language, publication types, ISSN and the whole summary |
| `database_info` | `db` |  | The database you pick: its menu name, description, build, record count and last update |
| `search_fields` | `db`, `name` |  | The search fields of the database you pick: name, full name, description, term count and whether it is a date, a number or hidden |

Records are read a week at a time by entry date (ESearch, 200 IDs a page, then ESummary for each page) and go on from two days before the last saved entry date. NCBI's search lets a week's window list at most 9,999 records, so keep a broad search to a recent start date. The database's description and fields are read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
