# Inlet source: DataCite

Reads DOI records (research data, software, papers and more) with their titles, creators, publisher, resource type, rights and usage counts, and the chosen repositories and member organizations, from [DataCite](https://datacite.org/) into a warehouse, through its public REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from DataCite's API documentation, in the shape it documents. This source has **not been run against a real DataCite account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-datacite-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → DataCite**, and fill in the form.

## Signing in

Reading public DOI records from the DataCite REST API needs no account or key. Fill in **Repository IDs**, **Member IDs** or a **Search**, so all of DataCite (tens of millions of records) is not read.

**Test source** counts the DOI records that match.

## Settings

| Field | Default | Notes |
|---|---|---|
| Repository IDs | none | DataCite repository (client) IDs, like cern.zenodo, separated by commas. |
| Member IDs | none | DataCite member (provider) IDs, like cern, separated by commas. |
| Search | none | Optional search over the DOI records, in DataCite query syntax, like climate or types.resourceTypeGeneral:Dataset. |
| Start date | none | Read DOI records changed on or after this day (YYYY-MM-DD). Empty reads the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `dois` | `id` | `updated` | DOI records of the chosen repositories, members or search, with titles, creators, types, rights and counts |
| `clients` | `id` |  | The chosen repositories |
| `providers` | `id` |  | The chosen member organizations |

`dois` reads the records changed since the last sync day, 1,000 a request, following DataCite's cursor links. Only findable (public) records are read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
