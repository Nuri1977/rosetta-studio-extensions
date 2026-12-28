# Inlet source: Flowroute

Reads a [Flowroute](https://www.flowroute.com/) telephony account into a warehouse: the phone numbers you hold, the inbound routes and E911 addresses set on them, your CNAM records, and every SMS and MMS with its cost.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Flowroute's API documentation, in the shape it documents. This source has **not been run against a real Flowroute account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-flowroute-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Flowroute**, and fill in the form.

## Signing in

**Basic auth** with the **API access key and secret key** from Preferences > API Control in the Flowroute portal.

**Test source** lists one phone number.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access key | required | The API access key from Preferences > API Control in the Flowroute portal. |
| Secret key | required | Kept in Studio's keystore. The API secret key shown beside it. |
| Start date | none | Messages before this time are not read. Empty reads the last 90 days on the first sync. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `numbers` | `id` |  | One row per phone number on the account |
| `routes` | `id` |  | One row per inbound route (a SIP address or phone number calls go to) |
| `cnams` | `id` |  | One row per CNAM (caller name) record, with its approval |
| `e911_addresses` | `id` |  | One row per E911 address |
| `messages` | `id` | `timestamp` | One row per SMS or MMS sent or received, with its cost in nanodollars |

Messages are read from the saved timestamp (start_date) up to now (end_date), 200 per page, by offset; the first sync reads the last 90 days unless a start date is set.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
