# Inlet source: Africa's Talking

Reads messaging data from [Africa's Talking](https://africastalking.com/) into a warehouse: the app's account balance, the SMS messages people sent to your short codes and numbers, and, if you name a premium short code and keyword, who subscribed to it.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Africa's Talking's API documentation, in the shape it documents. This source has **not been run against a real Africa's Talking account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-africas-talking-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Africa's Talking**, and fill in the form.

## Signing in

With the **username** of your Africa's Talking app and its **API key** (Settings → API Key in the dashboard). Studio keeps the key in its keystore. Pick sandbox to read the sandbox app (username sandbox) instead of your live account.

**Test source** reads the account balance.

## Settings

| Field | Default | Notes |
|---|---|---|
| Username | required | The username of your Africa's Talking app (sandbox for the sandbox). |
| API key | required | Kept in Studio's keystore. The API key of that app, from Settings → API Key in the Africa's Talking dashboard. |
| Environment | `live` | live reads your real account; sandbox reads the test account of the sandbox app. |
| Premium short code | none | Optional: the premium SMS short code to read subscriptions of, such as 12345. Needs the keyword too. |
| Premium keyword | none | Optional: the keyword on that short code. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `balance` | `username` |  | One row: the currency and amount of the account balance, and when it was read |
| `messages` | `id` | `id` | One row per incoming SMS message: ID, link ID, sender, the number or short code it was sent to, text and time |
| `subscriptions` | `id` | `id` | One row per premium SMS subscriber of the short code and keyword in the settings (only when both are set): ID, phone number and time |

Africa's Talking gives incoming messages and subscriptions after a last ID, oldest first, so a sync goes on after the saved ID and a long first sync can stop and go on. Sent messages and their delivery reports come to your callback address, not through these calls, so they are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
