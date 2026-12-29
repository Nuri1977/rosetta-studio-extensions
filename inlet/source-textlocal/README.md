# Inlet source: Textlocal

Reads a [Textlocal](https://www.textlocal.com/) SMS account into a warehouse: every message sent with its status, the inboxes and the messages they received, the contact groups with their contacts, and the message templates.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Textlocal's API documentation, in the shape it documents. This source has **not been run against a real Textlocal account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-textlocal-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Textlocal**, and fill in the form.

## Signing in

An **API key** from Settings > API Keys in Textlocal, sent as the apikey parameter, and the region of the account (UK or India).

**Test source** lists the groups.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from Settings > API Keys in Textlocal. |
| Region | `uk` | uk for api.txtlocal.com, india for api.textlocal.in. |
| Start date | none | Sent messages before this time are not read. Empty reads the whole history. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `messages` | `id` | `datetime` | One row per message sent, oldest first, with its delivery status |
| `groups` | `id` |  | One row per contact group |
| `contacts` | `group_id`, `number` |  | One row per contact in each group |
| `inboxes` | `id` |  | One row per inbox (a number or keyword) |
| `inbox_messages` | `id` |  | One row per message received in each inbox |
| `templates` | `id` |  | One row per message template |

Sent messages are read oldest first from the saved datetime (min_time), 1000 at a time. Textlocal answers a refused key with status failure inside an ordinary answer, which Test source reports.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
