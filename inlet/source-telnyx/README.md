# Inlet source: Telnyx

Reads the phone numbers, messaging profiles, connections and number orders of a [Telnyx](https://telnyx.com) account into a warehouse, through the Telnyx API v2 (`https://api.telnyx.com/v2`), with an API key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Telnyx's API documentation, in the shape it documents. This source has **not been run against a real Telnyx account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-telnyx-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Telnyx**, and fill in the form.

## Signing in

1. **API key**: in the Telnyx Mission Control Portal, **Account settings → Keys & Credentials → API Keys**, create an API key. It is sent as `Authorization: Bearer <key>`.

**Test source** asks for one phone number (`GET /v2/phone_numbers?page[size]=1`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In the Telnyx Mission Control Portal, Account settings → Keys & Credentials → API Keys: create an API key (v2). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `phone_numbers` | `id` |  | Every phone number on the account, with its status, connection and messaging profile |
| `messaging_profiles` | `id` |  | Every messaging profile |
| `connections` | `id` |  | Every connection (SIP, credential, FQDN and others), with its type in `record_type` |
| `number_orders` | `id` |  | Every number order, with the numbers it asked for |

Pages come 250 records at a time. The API has no filter for what changed on these lists, so every stream is read whole on each sync. Call and message detail records are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
