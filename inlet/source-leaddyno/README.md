# Inlet source: LeadDyno

Reads the affiliates, the leads they referred and the purchases of a [LeadDyno](https://www.leaddyno.com/) affiliate program into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from LeadDyno's API documentation, in the shape it documents. This source has **not been run against a real LeadDyno account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-leaddyno-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → LeadDyno**, and fill in the form.

## Signing in

**Private key**: in LeadDyno, open **Settings**, then **Integrations**, and copy the private API key (not the public one). It is sent as the `key` parameter of each request.

**Test source** asks for the first page of affiliates. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Private key | required | Kept in Studio's keystore. The private API key from LeadDyno (Settings, Integrations, API keys). Sent as the key parameter. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `affiliates` | `id` |  | Affiliates, with status, code and link |
| `leads` | `id` |  | Leads, with the affiliate who referred them |
| `purchases` | `id` |  | Purchases, with amount, plan, lead and affiliate |

Everything is read whole each sync, so a cancelled purchase or a newly approved affiliate is picked up.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
