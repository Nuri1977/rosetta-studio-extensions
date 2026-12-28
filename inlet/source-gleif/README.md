# Inlet source: GLEIF

Reads the Legal Entity Identifier (LEI) records of companies and other legal entities in the countries you pick, the organizations that issue LEIs, and the list of entity legal forms from the [GLEIF API](https://www.gleif.org/en/lei-data/gleif-api) into a warehouse. LEI data is open data that the Global Legal Entity Identifier Foundation publishes every day.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from GLEIF's API documentation, in the shape it documents. This source has **not been run against a real GLEIF account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gleif-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → GLEIF**, and fill in the form.

## Signing in

The GLEIF API is open and needs no account or key. Fill in the **Countries** whose entities to read, and if you like a **Registration status**, such as ISSUED.

**Test source** counts the LEI records that match.

## Settings

| Field | Default | Notes |
|---|---|---|
| Countries | required | Read the LEI records of entities whose legal address is in these countries: two-letter codes separated by commas, like MK,AL. There are about 2.8 million records in all. |
| Registration status | none | Only records with this registration status. Empty reads every status. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `lei_records` | `lei` |  | One row per LEI: the entity's legal name, legal and head office address, register number, legal form, status and its registration dates |
| `lei_issuers` | `lei` |  | The organizations that issue LEIs (local operating units) |
| `entity_legal_forms` | `code` |  | The ISO 20275 entity legal forms of every country, with their local names |

Every stream is read whole on each sync, 200 records a request, following the API's next links. GLEIF allows 60 requests a minute; a large country (Germany or the United States) has hundreds of thousands of records, so pick countries with care.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
