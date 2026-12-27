# Inlet source: NetHunt CRM

Reads the folders, folder fields and records of a [NetHunt CRM](https://nethunt.com/) workspace into a warehouse, through its integration API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NetHunt CRM's API documentation, in the shape it documents. This source has **not been run against a real NetHunt CRM account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nethunt-crm-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NetHunt CRM**, and fill in the form.

## Signing in

**Email** and **API key**: the email you sign in with, and the key from **Settings → Integrations → API key** in NetHunt CRM. They are sent as HTTP basic sign-in, as NetHunt asks.

**Test source** lists the folders you can read. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Email | required | The email address you sign in to NetHunt CRM with. |
| API key | required | Kept in Studio's keystore. Your NetHunt API key: in NetHunt CRM, Settings → Integrations → API key. |
| Start date | none | Read records created on or after this day (YYYY-MM-DD). Empty for all of them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `folders` | `id` |  | The folders (Companies, Contacts, Deals and your own) |
| `folder_fields` | `folder_id`, `name` |  | The fields of every folder |
| `records` | `id` | `created_at` | The records of every folder, with their field values as JSON |

Records are read by creation time from the last one read (the API's since parameter), up to 1000 per folder at a time. NetHunt's integration API has no list of changed records, so an edit to a record read earlier shows up only on a full refresh; pick incremental with dedupe on the id for new records, and full refresh now and then for edits.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
