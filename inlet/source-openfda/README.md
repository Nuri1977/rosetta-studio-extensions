# Inlet source: openFDA

Reads drug, food and device recall (enforcement) reports and drug adverse event reports from the U.S. Food and Drug Administration's [openFDA](https://open.fda.gov/) into a warehouse, through its public API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from openFDA's API documentation, in the shape it documents. This source has **not been run against a real openFDA account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-openfda-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → openFDA**, and fill in the form.

## Signing in

openFDA needs no account. An **API key** is optional; a free one from open.fda.gov/apis/authentication raises the limit from 1,000 to 120,000 requests a day, and is sent as the `api_key` parameter. openFDA allows 240 requests a minute; the core waits when it is told to slow down.

**Test source** reads one drug recall report.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | none | Kept in Studio's keystore. Optional. A free openFDA API key (open.fda.gov/apis/authentication) raises the daily limit from 1,000 to 120,000 requests. |
| Start date | none | Read reports from this day on (YYYY-MM-DD). Empty reads the last 30 days. |
| Drug adverse events | `true` | Also read drug adverse event reports, one request or more a day (several thousand reports a day). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `drug_enforcement` | `recall_number` | `report_date` | Drug recall reports, with firm, class, reason and product |
| `food_enforcement` | `recall_number` | `report_date` | Food recall reports |
| `device_enforcement` | `recall_number` | `report_date` | Medical device recall reports |
| `drug_events` | `safetyreportid` | `receivedate` | Drug adverse event reports, with patient, reactions and drugs; left out when Drug adverse events is off |

openFDA writes days as YYYYMMDD; this source stores them as dates. A search matching nothing is not an error. openFDA gives at most 25,000 records for one search, so the recalls are read 90 days at a time and the adverse events one day at a time. openFDA data is not for medical decisions, as the FDA says.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
