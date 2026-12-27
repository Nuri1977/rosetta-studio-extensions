# Inlet source: Kinsta

Reads the WordPress sites, site environments, applications, databases and company users of a [Kinsta](https://kinsta.com) company into a warehouse, through its API (`api.kinsta.com/v2`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Kinsta's API documentation, in the shape it documents. This source has **not been run against a real Kinsta account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kinsta-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Kinsta**, and fill in the form.

## Signing in

**API key**: in MyKinsta, your name → **Company settings → API Keys → Create API key**. Kinsta shows the key once.

**Company ID**: in MyKinsta, **Company settings → Billing details**.

**Test source** reads the site list. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In MyKinsta, your name → Company settings → API Keys → Create API key (shown once). |
| Company ID | required | In MyKinsta, Company settings → Billing details: the company ID. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `sites` | `id` |  | WordPress sites, with status and labels |
| `environments` | `id` |  | Environments of each site (live and staging), with primary domain and PHP version |
| `applications` | `id` |  | Application hosting apps |
| `databases` | `id` |  | Database hosting databases, with type, version and size limits |
| `company_users` | `id` |  | Users of the company |

Applications and databases page with limit and offset (100); the other lists come whole. The API has no changed-since filter, so every stream is a full refresh. SSH details, backups and logs are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
