# Inlet source: 46elks

Reads a [46elks](https://46elks.com/) telephony account into a warehouse: the account balance, the phone numbers allocated, and the history of every SMS, MMS and call with its cost.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from 46elks's API documentation, in the shape it documents. This source has **not been run against a real 46elks account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-46elks-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → 46elks**, and fill in the form.

## Signing in

**Basic auth** with the **API username and password** shown in the 46elks dashboard (not your login).

**Test source** reads the account.

## Settings

| Field | Default | Notes |
|---|---|---|
| API username | required | The API username from the 46elks dashboard (it starts with u). |
| API password | required | Kept in Studio's keystore. The API password shown beside it. |
| Start date | none | Messages and calls before this time are not read. Empty reads the whole history. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `account` | `id` |  | The account, with its balance (in 1/10000 of the currency) |
| `numbers` | `id` |  | One row per phone number allocated, active or not |
| `sms` | `id` | `created` | One row per SMS sent or received, newest first, 100 per page |
| `mms` | `id` | `created` | One row per MMS sent or received |
| `calls` | `id` | `created` | One row per call, with its legs and actions as JSON |

SMS, MMS and calls are read newest first, following 46elks' next marker, back to the saved created time (the end parameter), so a sync reads only what is new since the last one. Costs are in 1/10000 of the account currency.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
