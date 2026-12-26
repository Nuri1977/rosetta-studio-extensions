# Inlet source: Outseta

Reads the people, accounts, deals and plans of an [Outseta](https://www.outseta.com) account into a warehouse, through the Outseta REST API (`https://<subdomain>.outseta.com/api/v1`), with an API key and its secret key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Outseta's API documentation, in the shape it documents. This source has **not been run against a real Outseta account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-outseta-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Outseta**, and fill in the form.

## Signing in

1. **Subdomain**: the first part of your Outseta address, `acme` for `acme.outseta.com`.
2. **API key** and **Secret key**: in Outseta, **Settings → Integrations → API Keys**, add a key; the secret is shown once. They are sent as `Authorization: Outseta <key>:<secret>`.

**Test source** lists one person (`GET /api/v1/crm/people`). The secret key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Subdomain | required | The first part of your Outseta address: acme for acme.outseta.com. |
| API key | required | In Outseta, Settings → Integrations → API Keys: add an API key. |
| Secret key | required | Kept in Studio's keystore. The secret key shown once when the API key is made. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `people` | `uid` |  | Every person in the CRM, with the account they belong to |
| `accounts` | `uid` |  | Every account, with its stage and current subscription and plan |
| `deals` | `uid` |  | Every deal, with its pipeline stage |
| `plans` | `uid` |  | Every billing plan, with its rates |

Pages come 100 records at a time. The `created` and `updated` times are kept as text as the API sends them, since it may send them without a time zone. Every stream is read whole on each sync. Invoices, support tickets and email lists are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
