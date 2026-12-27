# Inlet source: Flowlu

Reads the CRM of a [Flowlu](https://www.flowlu.com/) workspace into a warehouse: contacts and organizations, opportunities with budget, stage and dates, and the sales pipelines and their stages.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Flowlu's API documentation, in the shape it documents. This source has **not been run against a real Flowlu account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-flowlu-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Flowlu**, and fill in the form.

## Signing in

An **API key**, sent as the api_key query parameter, made in Flowlu under Portal settings → API. **Company subdomain** is the first part of your Flowlu address.

**Test source** reads one CRM account.

## Settings

| Field | Default | Notes |
|---|---|---|
| Company subdomain | required | The first part of your Flowlu address: acme for acme.flowlu.com. |
| API key | required | Kept in Studio's keystore. A Flowlu API key: Portal settings → API → Create key, with read access to CRM. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `accounts` | `id` |  | CRM accounts: type 1 is an organization, 2 a contact; active 1 or 0 |
| `opportunities` | `id` |  | Opportunities (CRM leads) with budget, pipeline stage, owner and dates; active 1 in progress, 2 lost, 3 won |
| `pipelines` | `id` |  | Sales pipelines |
| `pipeline_stages` | `id` |  | Stages of the sales pipelines |

Every stream is read whole on each sync, 100 a page. Flowlu gives dates as text in the workspace's time zone (2026-01-31 14:05:00), so the date columns are kept as that text; cast them in SQL with the workspace's time zone.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
