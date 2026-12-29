# Inlet source: Sinch SMS

Reads the sent message batches, inbound messages, delivery reports and groups of a [Sinch](https://www.sinch.com/) SMS service plan into a warehouse, through the SMS REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Sinch's API documentation, in the shape it documents. This source has **not been run against a real Sinch account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sinch-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Sinch SMS**, and fill in the form.

## Signing in

**Service plan ID and API token**: in the Sinch dashboard, open **SMS**, then **Service APIs**, and copy the service plan ID and its API token. The token is sent as a Bearer token. Pick the **region** of the service plan (us, eu, au, br or ca).

**Test source** reads one group. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Region | `us` | The region of the service plan, as shown on the SMS, Service APIs page. |
| Service plan ID | required | The service plan ID from the Sinch dashboard (SMS, Service APIs). |
| API token | required | Kept in Studio's keystore. The API token of that service plan, sent as a Bearer token. |
| Start date | none | Read messages from this time on (ISO, like 2025-01-01T00:00:00Z). Empty reads the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `batches` | `id` | `created_at` | Sent message batches with recipients, body and times |
| `inbounds` | `id` | `received_at` | Messages sent to your numbers |
| `delivery_reports` | `batch_id`, `recipient` | `at` | Delivery reports, one row per batch and recipient |
| `groups` | `id` |  | Recipient groups and their sizes |

`batches`, `inbounds` and `delivery_reports` read from the saved time on with `start_date`; Sinch returns only the last 24 hours when it is not sent, so set a start date for a first sync that goes further back. `groups` is read whole each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
