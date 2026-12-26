# Inlet source: Baserow

Reads the tables, fields and rows of a [Baserow](https://baserow.io) workspace into a warehouse, through Baserow's REST API (`https://api.baserow.io/api` or your own server), with a database token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Baserow's API documentation, in the shape it documents. This source has **not been run against a real Baserow account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-baserow-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Baserow**, and fill in the form.

## Signing in

1. **Server address**: `https://api.baserow.io` for Baserow cloud (the default), or the address of your own server.
2. **Database token**: in Baserow, **Settings → Database tokens**, create a token with read access to the databases to load. It is sent as `Authorization: Token <token>`.

**Test source** checks the token (`GET /api/database/tokens/check/`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | `https://api.baserow.io` | https://api.baserow.io for Baserow cloud, or the address of your own Baserow server. |
| Database token | required | Kept in Studio's keystore. A Baserow database token: in Baserow, Settings → Database tokens, create a token with read access to the databases to load. |
| Table IDs | none | Only these tables, as a comma-separated list of table IDs (the number in a table's address). Empty for every table the token can read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `tables` | `id` |  | Every table the token can read, or the table IDs picked |
| `fields` | `id` |  | The fields (columns) of each table, with their type |
| `rows` | `table_id`, `id` |  | One row a Baserow row, keyed by table and row ID; its fields by name as JSON in `data` |

Rows of every table are kept in one `rows` table, with each row's fields as JSON under their names (`user_field_names=true`), so a table of any shape loads; take fields out with JSON functions in your models. The API has no filter for what changed, so every stream is read whole on each sync, 200 rows a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
