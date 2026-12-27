# Inlet source: Grist

Reads the sites, workspaces, documents, tables and table records of a [Grist](https://www.getgrist.com) account into a warehouse, through Grist's REST API (`/api`). It works with getgrist.com, a team site, or your own Grist server.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Grist's API documentation, in the shape it documents. This source has **not been run against a real Grist account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-grist-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Grist**, and fill in the form.

## Signing in

**Grist address**: `https://docs.getgrist.com` for personal sites, your team site's address (such as `https://acme.getgrist.com`), or your own server.

**API key**: in Grist, open **Profile settings → API** and make a key. It reads everything the user can see.

**Test source** lists your sites. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Grist address | `https://docs.getgrist.com` | https://docs.getgrist.com, your team site such as https://acme.getgrist.com, or your own Grist server. |
| API key | required | Kept in Studio's keystore. The API key from Profile settings, API. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `orgs` | `id` |  | The sites (organizations) the user can see |
| `workspaces` | `id` |  | Workspaces in each site |
| `docs` | `id` |  | Documents in each workspace |
| `tables` | `doc_id`, `id` |  | Tables in each document |
| `records` | `doc_id`, `table_id`, `id` |  | Every row of every table, keyed by document, table and row ID; the cells are kept whole in `fields` |

Grist does not page these lists, so every stream is read whole on each sync. The `records` table keeps each row's cells as JSON in `fields`, because every Grist table has its own columns; pick them out in a model, such as `fields->>'Name'`. A large site can mean many requests, one per table.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
