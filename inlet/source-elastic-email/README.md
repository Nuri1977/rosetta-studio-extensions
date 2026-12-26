# Inlet source: Elastic Email

Reads the contacts, lists, campaigns, templates and suppressions of an [Elastic Email](https://elasticemail.com) account into a warehouse, through the Elastic Email API v4 (`https://api.elasticemail.com/v4`), with an API key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Elastic Email's API documentation, in the shape it documents. This source has **not been run against a real Elastic Email account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-elastic-email-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Elastic Email**, and fill in the form.

## Signing in

1. **API key**: in Elastic Email, **Settings → Manage API Keys**, create a key with read access to contacts, lists, campaigns and templates. It is sent as the `X-ElasticEmail-ApiKey` header.

**Test source** lists one contact list (`GET /v4/lists`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Elastic Email, Settings → Manage API Keys: create a key with read access to contacts, lists, campaigns and templates. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `email` |  | Every contact, with its status, custom fields and activity totals |
| `lists` | `public_list_id` |  | Every contact list |
| `campaigns` | `name` |  | Every campaign, with its recipients, options and the subject of each content variant |
| `templates` | `name` |  | Every personal template (global templates are left out) |
| `suppressions` | `email` |  | Every suppressed address (bounces, complaints and unsubscribes) |

Pages come 100 records at a time. The dates are kept as text as the API sends them, since it sends them without a time zone. Every stream is read whole on each sync. Email logs, statistics and template bodies are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
