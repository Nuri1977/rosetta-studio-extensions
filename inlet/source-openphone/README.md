# Inlet source: OpenPhone

Reads the phone numbers, contacts and conversations of an [OpenPhone](https://www.openphone.com/) workspace (OpenPhone is now called Quo) into a warehouse, through its public API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OpenPhone's API documentation, in the shape it documents. This source has **not been run against a real OpenPhone account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-openphone-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OpenPhone**, and fill in the form.

## Signing in

**API key**: in OpenPhone, **Settings → API**, then generate a key (workspace owners and admins only). It is sent as-is in the `Authorization` header, with no `Bearer` in front.

**Test source** lists the phone numbers. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A workspace API key: Settings → API in OpenPhone (now Quo). Only workspace owners and admins can create one. |
| Start date | none | Read conversations updated on or after this day (YYYY-MM-DD). Empty for the last year. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `phone_numbers` | `id` |  | The workspace's phone numbers and who uses them |
| `contacts` | `id` |  | Contacts, with their name, company, emails, phone numbers and custom fields |
| `conversations` | `id` | `updated_at` | Conversations, with the participants, the number used and the last activity |

Calls and messages are not read: the API lists them only for one phone number and one participant at a time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
