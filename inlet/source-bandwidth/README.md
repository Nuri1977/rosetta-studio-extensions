# Inlet source: Bandwidth

Reads the messages, calls, call recordings and conferences of a [Bandwidth](https://www.bandwidth.com/) account into a warehouse, through its Messaging and Voice APIs.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Bandwidth's API documentation, in the shape it documents. This source has **not been run against a real Bandwidth account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bandwidth-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Bandwidth**, and fill in the form.

## Signing in

**API user**: in the Bandwidth App, open **Account**, then **Users**, and make an API user with the Messaging and Voice roles. Its username and password are sent as Basic auth, with the account ID in each address.

**Test source** reads one call. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Account ID | required | The Bandwidth account ID (top of the Bandwidth App). |
| API username | required | The username of an API user with the Messaging and Voice roles (Bandwidth App, Account, Users). |
| API password | required | Kept in Studio's keystore. That API user's password. Sent as Basic auth. |
| Start date | none | Read messages and calls from this time on (ISO, like 2025-01-01T00:00:00Z). Empty reads the last 14 days, as far back as Bandwidth keeps message records. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `messages` | `message_id` | `receive_time` | Message records (no message text) with direction, status, error code and carrier |
| `calls` | `call_id` | `start_time` | Calls with direction, times, duration and why they ended |
| `recordings` | `recording_id` |  | Call recordings with their times, format and media address |
| `conferences` | `id` |  | Conferences with their times |

Bandwidth keeps message records for a short time only, so the first sync reads the last 14 days unless a start date is set; `messages` and `calls` then read only what is new, going back an hour (messages) or a day (calls). Recordings and conferences are read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
