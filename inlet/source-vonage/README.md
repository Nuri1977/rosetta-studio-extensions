# Inlet source: Vonage

Reads a [Vonage](https://developer.vonage.com/) Communications API account (formerly Nexmo) into a warehouse: the balance, the phone numbers you rent and where they send their traffic, your applications and subaccounts, and every SMS sent with its network, status and price.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Vonage's API documentation, in the shape it documents. This source has **not been run against a real Vonage account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-vonage-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Vonage**, and fill in the form.

## Signing in

The **API key and API secret** from the Vonage API dashboard: sent as basic auth to api.nexmo.com, and as the api_key and api_secret parameters to rest.nexmo.com for the balance and numbers.

**Test source** lists one application.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | The API key from the Vonage API dashboard (the Communications APIs, formerly Nexmo). |
| API secret | required | Kept in Studio's keystore. The API secret shown beside it. |
| Start date | none | SMS records before this time are not read. Empty reads the last 7 days on the first sync. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `balance` | `api_key` |  | The account balance |
| `numbers` | `msisdn` |  | One row per phone number rented, with its callbacks |
| `applications` | `id` |  | One row per application, with its capabilities as JSON |
| `subaccounts` | `api_key` |  | One row per subaccount |
| `sms_records` | `message_id` | `date_received` | One row per SMS sent, from the Reports API, with its status and price |

SMS records are read one day at a time from the saved date_received up to now, following the Reports API's next link; the first sync reads the last 7 days unless a start date is set.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
