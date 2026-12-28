# Inlet source: NVD (CVE API)

Reads public vulnerability data from the [National Vulnerability Database](https://nvd.nist.gov/) (NVD) CVE API 2.0 into a warehouse: every CVE changed since the start date, with its status, description, CVSS v3.1 and v2 scores, the CISA exploited date and due date where there is one, weaknesses, affected products and references, and the history of each change the NVD made.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NVD's API documentation, in the shape it documents. This source has **not been run against a real NVD account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nvd-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NVD (CVE API)**, and fill in the form.

## Signing in

Nothing is needed, but a free [NVD API key](https://nvd.nist.gov/developers/request-an-api-key) raises the limit from 5 to 50 requests in 30 seconds. It is sent in the apiKey header. The NVD answers too many requests with HTTP 403, and the core waits and tries again.

**Test source** asks for one CVE, so a refused key shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | none | Kept in Studio's keystore. Optional. A free NVD API key raises the limit from 5 to 50 requests in 30 seconds. Ask for one at nvd.nist.gov/developers/request-an-api-key. |
| Start date | none | The first day of changes to read. Empty starts 30 days ago; an early day such as 1999-01-01 reads the whole database, in 120-day windows. |
| Keyword | none | Optional. Only CVEs whose description has these words, such as openssl. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `cves` | `id` | `last_modified` | One row per CVE: status, published and changed times, first description, CVSS v3.1 score, severity and vector, CVSS v2 score, CISA dates, and the metrics, weaknesses, configurations and references as JSON |
| `cve_history` | `change_id` | `created` | One row per change the NVD made to a CVE: event name, source, time and the details of what changed |

The CVE API takes at most 120 days of changes in one question, so a first sync from an early start date is read in 120-day windows, each saved as it ends. A keyword narrows the cves stream only. The NVD keeps times without a time zone; they are UTC.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
