# Inlet source: Infobip

Reads an [Infobip](https://www.infobip.com/) communications account into a warehouse: the balance, the phone numbers owned, and the log of every SMS and email sent, with its status, price and error.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Infobip's API documentation, in the shape it documents. This source has **not been run against a real Infobip account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-infobip-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Infobip**, and fill in the form.

## Signing in

An **API key** sent as Authorization: App <key>, on your **personal base URL** (xxxxx.api.infobip.com, shown on the Infobip portal home page). Make the key under Developers → API keys.

**Test source** reads the balance.

## Settings

| Field | Default | Notes |
|---|---|---|
| Base URL | required | Your personal API base URL from the Infobip portal home page, such as xxxxx.api.infobip.com. |
| API key | required | Kept in Studio's keystore. An Infobip API key: Developers → API keys, with the logs and numbers scopes. |
| Look back (hours) | `2` | Each sync reads this many hours again before the newest log it saw, to pick up delivery reports that came later. Infobip keeps logs for 48 hours. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `balance` | `currency` |  | The account balance and its currency |
| `numbers` | `number_key` |  | One row per phone number owned, with its capabilities |
| `sms_logs` | `message_id` | `sent_at` | One row per SMS sent, with status, price and error |
| `email_logs` | `message_id` | `sent_at` | One row per email sent, with status, price and error |

Infobip keeps logs for 48 hours, and answers at most 1,000 per request. Each sync reads from the saved sentAt (less the look back, and never further back than 48 hours), so sync at least once a day, and more often if more than 1,000 messages go out between syncs.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
