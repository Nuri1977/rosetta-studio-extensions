# Inlet source: GBIF

Reads species occurrence records (where and when a species was seen or collected) for a country, chosen datasets or chosen taxa, with those datasets, taxa and the country's publishing organizations, from [GBIF](https://www.gbif.org/), the Global Biodiversity Information Facility, into a warehouse, through its public API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from GBIF's API documentation, in the shape it documents. This source has **not been run against a real GBIF account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gbif-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → GBIF**, and fill in the form.

## Signing in

GBIF's API needs no account or key for reading. Fill in a **Country**, **Dataset keys**, **Taxon keys**, or a mix; occurrences must match all that are filled in.

**Test source** counts the occurrences that match.

## Settings

| Field | Default | Notes |
|---|---|---|
| Country | none | Two-letter country code, like MK or NL: occurrences recorded in it and the organizations based there. |
| Dataset keys | none | GBIF dataset keys (the id in a gbif.org/dataset/ address), separated by commas. |
| Taxon keys | none | GBIF taxon keys (the number in a gbif.org/species/ address), separated by commas, like 212 for birds. |
| Start date | none | Read occurrences GBIF processed on or after this day (YYYY-MM-DD). Empty reads the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `occurrences` | `key` | `last_interpreted` | Occurrence records, with species and its classification, place, date, observer and quality issues |
| `datasets` | `key` |  | The chosen datasets; left out without dataset keys |
| `organizations` | `key` |  | Organizations based in the country that publish data; left out without a country |
| `taxa` | `key` |  | The chosen taxa with their rank and classification; left out without taxon keys |

`occurrences` reads one day of GBIF processing at a time, 300 records a request. GBIF pages at most 100,000 records for one search, so a day on which GBIF reprocessed a whole large dataset can stop with an error; narrow the filters then. The GBIF data use agreement asks you to cite the datasets you use.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
