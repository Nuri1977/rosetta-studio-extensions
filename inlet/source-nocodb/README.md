# Inlet source: NocoDB

Reads the bases, tables and records of a [NocoDB](https://nocodb.com) workspace into a warehouse, through NocoDB's v2 REST API (`https://app.nocodb.com/api/v2` or your own server).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NocoDB's API documentation, in the shape it documents. This source has **not been run against a real NocoDB account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nocodb-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NocoDB**, and fill in the form.

## Signing in

1. **Server address**: `https://app.nocodb.com` for NocoDB cloud (the default), or the address of your own server.
2. **API token**: in NocoDB, **Account settings → Tokens**, add a token. It is sent in the `xc-token` header and reads what your user can see.

**Test source** lists your bases (`GET /api/v2/meta/bases/`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | `https://app.nocodb.com` | https://app.nocodb.com for NocoDB cloud, or the address of your own NocoDB server. |
| API token | required | Kept in Studio's keystore. A NocoDB API token: in NocoDB, Account settings → Tokens, add a token. It reads what your user can see. |
| Base IDs | none | Only these bases, as a comma-separated list of base IDs (they start with p). Empty for every base. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `bases` | `id` |  | Every base, or the base IDs picked |
| `tables` | `id` |  | The tables of each base |
| `records` | `table_id`, `id` |  | One row a NocoDB record, keyed by table and record ID; its fields by name as JSON in `data` |

Records of every table are kept in one `records` table, with each record's fields as JSON under their names, so a table of any shape loads; take fields out with JSON functions in your models. The API has no filter for what changed that fits every table, so every stream is read whole on each sync, 100 records a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
