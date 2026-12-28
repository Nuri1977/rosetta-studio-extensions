# Inlet source: Voximplant

Reads a [Voximplant](https://voximplant.com/) communications account into a warehouse: the account balance, the applications and their users, the phone numbers rented, every call session with its calls and recordings, and the money spent.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Voximplant's API documentation, in the shape it documents. This source has **not been run against a real Voximplant account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-voximplant-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Voximplant**, and fill in the form.

## Signing in

The **account ID and API key** from Settings > API Keys in the Voximplant control panel, sent as the account_id and api_key parameters.

**Test source** reads the account.

## Settings

| Field | Default | Notes |
|---|---|---|
| Account ID | required | The account ID from Settings > API Keys in the Voximplant control panel. |
| API key | required | Kept in Studio's keystore. The API key shown beside it. |
| Start date | none | Calls and transactions before this time are not read. Empty reads the last 30 days on the first sync. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `account` | `account_id` |  | The account, with its balance |
| `applications` | `application_id` |  | One row per application |
| `users` | `user_id` |  | One row per user of each application |
| `phone_numbers` | `phone_id` |  | One row per phone number rented |
| `call_history` | `call_session_history_id` | `start_date` | One row per call session, oldest first, with its calls, recordings and other charges as JSON |
| `transactions` | `transaction_id` | `performed_at` | One row per charge or payment on the account |

Call history and transactions are read from the saved time (from_date, UTC) up to now, 1000 at a time by offset; the first sync reads the last 30 days unless a start date is set. Voximplant answers a refused key with an error inside an ordinary answer, which Test source reports.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
