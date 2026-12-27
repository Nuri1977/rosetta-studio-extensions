# Inlet source: NocoBase

Reads the users, roles and collections of a [NocoBase](https://www.nocobase.com/) app, and the records of the collections you name, into a warehouse, through NocoBase's HTTP API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NocoBase's API documentation, in the shape it documents. This source has **not been run against a real NocoBase account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nocobase-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NocoBase**, and fill in the form.

## Signing in

**NocoBase address**: the address of the app, such as `https://nocobase.example.com`.

**API key**: **Settings → API keys → Add API key** (the API keys plugin must be switched on). The key acts with the role it was made for, so that role must be allowed to view the users, roles and collections to read.

**Collections**: the names of the collections whose records to read (shown in the collection manager), such as `orders,customers`.

**Test source** names the signed-in user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| NocoBase address | required | The address of your NocoBase app, such as https://nocobase.example.com. |
| API key | required | Kept in Studio's keystore. An API key from Settings → API keys (the API keys plugin must be on). It reads with the role it was made for. |
| Collections | none | Names of the collections whose records to read, separated by commas, such as orders,customers. Leave empty to read none. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Users |
| `roles` | `name` |  | Roles, with their action strategy |
| `collections` | `name` |  | Collections (their definitions) |
| `records` | `collection`, `id` |  | Records of the chosen collections, each kept whole as JSON with its collection name and ID |

Every stream is read whole each sync, 200 records a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
