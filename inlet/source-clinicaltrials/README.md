# Inlet source: ClinicalTrials.gov

Reads clinical studies with their status, sponsor, conditions, phases and enrollment, and each study's sites and interventions, from [ClinicalTrials.gov](https://clinicaltrials.gov/) (the U.S. National Library of Medicine's registry) into a warehouse, through its public API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ClinicalTrials.gov's API documentation, in the shape it documents. This source has **not been run against a real ClinicalTrials.gov account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-clinicaltrials-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ClinicalTrials.gov**, and fill in the form.

## Signing in

ClinicalTrials.gov needs no account or key. Narrow the read with a **Condition** and **Other terms**, or leave both empty to read every study updated since the start date. The API allows about 50 requests a minute; the core waits when it is told to slow down.

**Test source** reads the API's version and data date.

## Settings

| Field | Default | Notes |
|---|---|---|
| Condition | none | Read only studies of this condition or disease, like asthma or type 2 diabetes. Empty reads every condition. |
| Other terms | none | Words to search the rest of a study for, like a drug, a sponsor or a place. Empty searches nothing more. |
| Start date | none | Read studies last updated on or after this day (YYYY-MM-DD). Empty reads the last 30 days. |
| Page size | `200` | Studies a request, up to 1,000. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `studies` | `nct_id` | `last_update_post_date` | Studies, with status, dates, sponsor, design, phases, enrollment and conditions |
| `study_locations` | `nct_id`, `facility`, `city`, `country` | `last_update_post_date` | The sites of each study, with city, country and map point |
| `study_interventions` | `nct_id`, `type`, `name` | `last_update_post_date` | The drugs, devices and other interventions of each study |

All three streams ask for studies last updated since the last update day they saw, oldest first. Start and completion dates stay as text, because ClinicalTrials.gov often gives only a month (2025-03).

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
