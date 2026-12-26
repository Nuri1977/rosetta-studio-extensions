# Inlet source: PocketBase

Reads the collections and records of a [PocketBase](https://pocketbase.io) server into a warehouse, through its Web API (`/api`), with a superuser token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from PocketBase's API documentation, in the shape it documents. This source has **not been run against a real PocketBase account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-pocketbase-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → PocketBase**, and fill in the form.

## Signing in

1. **Server address**: the address of your PocketBase server, such as `https://pb.example.com`.
2. **Superuser token**: in the PocketBase dashboard, **Collections → _superusers**, open a superuser and use **Impersonate** to make a token with a long duration. It is sent as the `Authorization` header.

**Test source** asks for one collection (`GET /api/collections?perPage=1`), which only a superuser may do. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address of your PocketBase server, such as https://pb.example.com. |
| Superuser token | required | Kept in Studio's keystore. A long-lived superuser auth token: in the PocketBase dashboard, Collections → _superusers → open a superuser → Impersonate, and set a long duration. |
| Collections | none | Only these collections, comma-separated by name. Empty for every collection that is not a system one. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `collections` | `id` |  | Every collection that is not a system one, or the collections picked, with its fields as JSON |
| `records` | `collection`, `id` |  | One row a record, keyed by collection and record ID; its fields as JSON in `data` |

Records of every collection are kept in one `records` table, with their fields as JSON in `data`. Records of auth collections include e-mail addresses when the collection shows them. Every stream is read whole on each sync, 200 records a page. A superuser token ends at its duration; make a new one when Test source is refused.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
