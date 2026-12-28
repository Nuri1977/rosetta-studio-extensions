# Inlet source: INSEE Sirene

Reads the French business register [Sirene](https://www.sirene.fr/) from INSEE's Sirene API into a warehouse: the companies (unités légales, by SIREN) and establishments (établissements, by SIRET) that match the queries you write, with their name, activity code, legal category, size band, address and their history of periods, and the dates INSEE last updated each collection.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from INSEE's API documentation, in the shape it documents. This source has **not been run against a real INSEE account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-insee-sirene-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → INSEE Sirene**, and fill in the form.

## Signing in

An **API key**: make an account on portail-api.insee.fr, create an application and subscribe it to the Sirene API (public plan); the key is on the application's page.

**Test source** asks for the service's state, so a refused key shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. The key of your application subscribed to the Sirene API on portail-api.insee.fr. |
| Companies query | none | A Sirene query for the companies to read, such as periode(activitePrincipaleUniteLegale:62.01Z). Empty leaves the companies stream out. |
| Establishments query | none | A Sirene query for the establishments to read, such as codeCommuneEtablissement:69123 AND periode(etatAdministratifEtablissement:A). Empty leaves the establishments stream out. |
| Start date | none | Optional. Reads only records INSEE processed on or after this day (then the saved time). Empty reads every record of the queries. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `legal_units` | `siren` | `last_processed` | One row per company (SIREN): name, acronym, state, legal category, APE code, head office, size band and category, employer and social economy flags, created and processed times, and every period in periods |
| `establishments` | `siret` | `last_processed` | One row per establishment (SIRET): company, head office or not, state, APE code, sign, size band, address in parts and whole, created and processed times, and every period in periods |
| `updates` | `collection` |  | One row per collection: when INSEE last made data available and last processed it |

Write the queries in Sirene's query language (see the API's documentation); a stream with an empty query is left out, because the whole register has tens of millions of records. An incremental sync adds a condition on the processing time to the query; when nothing has changed the API answers 404, which the source takes as no records. The API allows 30 requests a minute and the core waits when it is asked to.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
