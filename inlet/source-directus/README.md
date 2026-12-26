# Inlet source: Directus

Reads the collections, fields and items of a [Directus](https://directus.io) project into a warehouse, through Directus's REST API, with a static token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Directus's API documentation, in the shape it documents. This source has **not been run against a real Directus account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-directus-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Directus**, and fill in the form.

## Signing in

1. **Project address**: the address of your Directus project, such as `https://example.directus.app`.
2. **Static token**: in Directus, **User Directory**, open a user with read access to the collections, generate a **Token** and save the user. It is sent as `Authorization: Bearer <token>`.

**Test source** reads the token's user (`GET /users/me`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Project address | required | The address of your Directus project, such as https://example.directus.app. |
| Static token | required | Kept in Studio's keystore. In Directus, User Directory → a user with read access → Token: generate a static token and save the user. |
| Collections | none | Only these collections, as a comma-separated list of collection names. Empty for every collection the token can read (Directus's own directus_ collections are left out). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `collections` | `collection` |  | Every collection with a table that the token can read, or the collections picked; Directus's own directus_ collections and folders are left out |
| `fields` | `collection`, `field` |  | The fields of each collection, with their type |
| `items` | `collection`, `id` |  | One row a Directus item, keyed by collection and its id; the item's fields as JSON in `data` |

Items of every collection are kept in one `items` table, keyed by the item's `id` field (items of a collection whose key field has another name are skipped), with the item's fields as JSON in `data`. Every stream is read whole on each sync, 200 items a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
