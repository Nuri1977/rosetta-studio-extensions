# Inlet source: ClickSend

Reads the SMS a [ClickSend](https://www.clicksend.com) account sent and received, its contact lists and their contacts into a warehouse, through the ClickSend REST API v3 (`https://rest.clicksend.com/v3`). It only reads; it sends nothing.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ClickSend's API documentation, in the shape it documents. This source has **not been run against a real ClickSend account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-clicksend-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ClickSend**, and fill in the form.

## Signing in

1. **API username** and **API key**: in the ClickSend dashboard, **Developers → API Credentials**. They are sent with basic authentication.

**Test source** reads your account. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API username | required | In the ClickSend dashboard, Developers → API Credentials: the username shown there. |
| API key | required | Kept in Studio's keystore. On the same API Credentials page. |
| Start date | none | SMS history from this day (YYYY-MM-DD). Empty reads all of it. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `sms_history` | `message_id` | `date` | Sent SMS with status, parts and price; read incrementally from the last send time, with date_from |
| `sms_inbound` | `message_id` |  | Inbound SMS replies |
| `contact_lists` | `list_id` |  | Contact lists, with contact counts |
| `contacts` | `contact_id` |  | Contacts of each list |

Times are the API's Unix seconds. Every stream but the SMS history is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
