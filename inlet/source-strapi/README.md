# Inlet source: Strapi

Reads the entries of the [Strapi](https://strapi.io) collection types you pick into a warehouse, through Strapi's REST API (`/api/<plural>`), with an API token. It reads Strapi 4 answers (fields under `attributes`) and Strapi 5 answers (flat fields with a `documentId`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Strapi's API documentation, in the shape it documents. This source has **not been run against a real Strapi account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-strapi-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Strapi**, and fill in the form.

## Signing in

1. **Server address**: the address of your Strapi server or Strapi Cloud project, such as `https://cms.example.com`.
2. **API token**: in the Strapi admin, **Settings → API Tokens**, create a **Read-only** token. It is sent as `Authorization: Bearer <token>`.
3. **Collection types**: the plural API IDs to read, comma-separated (`articles, categories`), as in each type's REST address.

**Test source** asks for one entry of the first collection type. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address of your Strapi server or Strapi Cloud project, such as https://cms.example.com. |
| API token | required | Kept in Studio's keystore. In the Strapi admin, Settings → API Tokens: create a Read-only token. |
| Collection types | required | The plural API IDs of the collection types to read, comma-separated, as in their REST address /api/<plural>: articles, categories. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `entries` | `collection`, `id` |  | One row a published entry, keyed by collection type and entry id; its fields as JSON in `data` |

Entries of every collection type picked are kept in one `entries` table, with their fields as JSON in `data` (relations and media only where the API returns them, as Strapi leaves them out unless asked). Single types are not read. Every collection type is read whole on each sync, 100 entries a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
