# Inlet source: seven

Reads a [seven](https://www.seven.io/) (formerly sms77) messaging account into a warehouse: the balance, every SMS sent and received and every voice call with its price and delivery status, and the address book with its groups.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from seven's API documentation, in the shape it documents. This source has **not been run against a real seven account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-seven-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → seven**, and fill in the form.

## Signing in

An **API key** from Developer > API keys in the seven app, sent in the X-Api-Key header.

**Test source** reads the balance.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from Developer > API keys in the seven app (formerly sms77). |
| Start date | none | SMS and calls before this day are not read. Empty reads the whole journal. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `balance` | `currency` |  | The account balance |
| `outbound_sms` | `id` | `timestamp` | One row per SMS sent, with its price and delivery report |
| `inbound_sms` | `id` | `timestamp` | One row per SMS received |
| `voice_calls` | `id` | `timestamp` | One row per text-to-speech call |
| `contacts` | `id` |  | One row per contact, with its properties as JSON |
| `groups` | `id` |  | One row per contact group |

The journals are read from the saved day (date_from), 100 at a time by offset, so a sync reads that day again and what came after.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
