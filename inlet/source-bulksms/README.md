# Inlet source: BulkSMS

Reads a [BulkSMS](https://www.bulksms.com/) account into a warehouse: the credit balance, the blocked numbers, and every message sent or received with its status and credit cost.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BulkSMS's API documentation, in the shape it documents. This source has **not been run against a real BulkSMS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bulksms-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BulkSMS**, and fill in the form.

## Signing in

**Basic auth** with an **API token**: make one in BulkSMS under Settings → Advanced → API Tokens and paste its ID and secret.

**Test source** reads the profile.

## Settings

| Field | Default | Notes |
|---|---|---|
| Token ID | required | The ID of an API token: Settings → Advanced → API Tokens in BulkSMS. |
| Token secret | required | Kept in Studio's keystore. That token's secret, shown once when it is made. |
| Start date | none | Messages submitted before this time are not read. Empty reads the whole history. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `profile` | `id` |  | The account, with its credit balance and quota |
| `blocked_numbers` | `id` |  | One row per blocked phone number |
| `messages` | `id` | `submission_date` | One row per message sent or received, with status and credit cost, 1,000 per request |

Messages are read newest first with a filter on submission.date: after the saved date, and before the oldest one already read on the next request, so a sync reads only messages submitted since the last one. A message's later status change is not read again.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
