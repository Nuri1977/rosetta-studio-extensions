# Inlet source: Plivo

Reads the messages, calls, phone numbers and applications of a [Plivo](https://www.plivo.com) account into a warehouse, through the Plivo API (`https://api.plivo.com/v1/Account/<auth_id>`), with the Auth ID and Auth Token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Plivo's API documentation, in the shape it documents. This source has **not been run against a real Plivo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-plivo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Plivo**, and fill in the form.

## Signing in

1. **Auth ID** and **Auth Token**: on the overview page of the Plivo console. They are sent with HTTP Basic auth.
2. **Start date** (optional): messages and calls from this day on, on the first sync; empty for the last 89 days.

**Test source** reads the account (`GET /v1/Account/<auth_id>/`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Auth ID | required | On the Plivo console's overview page: the account's Auth ID. |
| Auth Token | required | Kept in Studio's keystore. On the same page: the Auth Token. |
| Start date | none | Messages and calls from this day on, on the first sync. Empty for the last 89 days (Plivo keeps message records for 90 days). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `messages` | `message_uuid` | `message_time` | Message records (SMS, MMS, WhatsApp), with direction, state and cost |
| `calls` | `call_uuid` | `end_time` | Call records, with duration, billed duration, cost and hang-up cause |
| `numbers` | `number` |  | The phone numbers rented on the account |
| `applications` | `app_id` |  | The applications (answer and message URLs) of the account |

Messages are read from where the last sync stopped (`message_time__gte`, an hour back) and calls the same way on `end_time`; numbers and applications are read whole. Plivo keeps message records for 90 days and pages 20 records at a time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
