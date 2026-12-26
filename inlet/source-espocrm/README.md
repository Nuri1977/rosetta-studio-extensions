# Inlet source: EspoCRM

Reads the accounts, contacts, leads, opportunities and cases of an [EspoCRM](https://www.espocrm.com) instance, self-hosted or cloud, into a warehouse, through its REST API (`<site>/api/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from EspoCRM's API documentation, in the shape it documents. This source has **not been run against a real EspoCRM account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-espocrm-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → EspoCRM**, and fill in the form.

## Signing in

1. **Site address**: the address you open EspoCRM at, such as `https://crm.example.com`.
2. **API key**: in EspoCRM, **Administration → API Users**, create an API user with **API Key** authentication and a role that can read these records, then copy its key. It is sent in the `X-Api-Key` header.

**Test source** reads the API user's profile. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Site address | required | The address you open EspoCRM at, such as https://crm.example.com. |
| API key | required | Kept in Studio's keystore. In EspoCRM, Administration → API Users: create an API user with API Key authentication and a role that can read these records, then copy its key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `accounts` | `id` |  | Accounts, 200 a page, oldest first |
| `contacts` | `id` |  | Contacts, with their account |
| `leads` | `id` |  | Leads, with status, source and expected amount |
| `opportunities` | `id` |  | Opportunities, with stage, amount and close date |
| `cases` | `id` |  | Support cases |

Columns are the default fields of each entity in snake case; custom fields are not read. EspoCRM writes times in UTC without a zone, and they are read as UTC. Every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
