# Inlet source: Splunk On-Call

Reads the users, teams, escalation policies, routing keys and incident history of a [Splunk On-Call](https://www.splunk.com/en_us/products/on-call.html) (formerly VictorOps) organization into a warehouse, through its public API and reporting API (`api.victorops.com`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Splunk On-Call's API documentation, in the shape it documents. This source has **not been run against a real Splunk On-Call account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-splunk-on-call-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Splunk On-Call**, and fill in the form.

## Signing in

**API ID** and **API key**: in Splunk On-Call, **Integrations → API**. An admin may have to enable the API there first. The API ID is shown at the top; create a key with **New Key**.

**Incidents since**: optional, a date (YYYY-MM-DD) to start the incident history from.

**Test source** lists the teams. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API ID | required | In Splunk On-Call, Integrations → API (an admin enables the API there); the API ID is shown at the top. |
| API key | required | Kept in Studio's keystore. On the same page, New Key (or an existing key). |
| Incidents since | none | Optional: only incidents that started on or after this date (YYYY-MM-DD). Leave empty for the whole history the API keeps. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `username` |  | Users of the organization |
| `teams` | `slug` |  | Teams, with member counts |
| `escalation_policies` | `slug` |  | Escalation policies and their teams |
| `routing_keys` | `routing_key` |  | Routing keys and the policies they page |
| `incidents` | `incident_number` |  | Incident history from the reporting API, with paged users, teams and transitions, read whole each time |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
