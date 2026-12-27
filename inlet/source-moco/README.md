# Inlet source: MOCO

Reads the companies, contacts, projects, users, activities (time entries), invoices and deals of a [MOCO](https://www.mocoapp.com) account into a warehouse, through the MOCO API (`https://<subdomain>.mocoapp.com/api/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from MOCO's API documentation, in the shape it documents. This source has **not been run against a real MOCO account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-moco-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → MOCO**, and fill in the form.

## Signing in

1. **MOCO subdomain**: the first part of your address, `acme` for `acme.mocoapp.com`.
2. **API key**: in MOCO, your profile → **Integrations → API key**. It is sent as `Authorization: Token token=<key>` and reads what your user can see.

**Test source** reads the users list. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| MOCO subdomain | required | The first part of your MOCO address: acme for acme.mocoapp.com. |
| API key | required | Kept in Studio's keystore. In MOCO, your profile → Integrations → API key. It reads what your user can see. |
| Start date | none | The first sync reads records changed on or after this day. Leave empty to read them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `companies` | `id` | `updated_at` | Customers, suppliers and organizations |
| `contacts` | `id` | `updated_at` | People |
| `projects` | `id` | `updated_at` | Including archived ones |
| `users` | `id` |  | Including archived ones |
| `activities` | `id` | `updated_at` | Time entries |
| `invoices` | `id` | `updated_at` | Invoice headers, without line items |
| `deals` | `id` | `updated_at` | Sales pipeline |

MOCO answers 100 records a page and gives the next page in the `Link` header. Every stream but users is read with `updated_after`, so a later sync reads only what changed. Deleted records are not seen.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
