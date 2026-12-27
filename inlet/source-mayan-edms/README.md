# Inlet source: Mayan EDMS

Reads the document records, document types, cabinets, tags, metadata types and users of a [Mayan EDMS](https://www.mayan-edms.com) server into a warehouse, through its REST API (`/api/v4`). It reads what Mayan knows about each document (label, type, latest file's name, type and size), not the files themselves. Mayan EDMS runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Mayan EDMS's API documentation, in the shape it documents. This source has **not been run against a real Mayan EDMS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mayan-edms-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mayan EDMS**, and fill in the form.

## Signing in

**Mayan EDMS address**: your server's address, such as `https://docs.example.com`. Studio must be able to reach it.

**API token**: a token for a user that may view the documents, from `POST /api/v4/auth/token/obtain/` with that user's name and password, or made in the admin site under **Auth Token → Tokens**. It is sent as `Authorization: Token …`. The user sees only what their roles allow.

**Test source** reads `/users/current/`. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Mayan EDMS address | required | The address of your Mayan EDMS server, such as https://docs.example.com. |
| API token | required | Kept in Studio's keystore. The token of a user that may view the documents, from POST /api/v4/auth/token/obtain/ or the admin site, Auth Token, Tokens. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `documents` | `id` |  | Every document the user may view, with its type and latest file |
| `document_types` | `id` |  | Document types and their trash and delete periods |
| `cabinets` | `id` |  | Cabinets, with their full path |
| `tags` | `id` |  | Tags |
| `metadata_types` | `id` |  | Metadata types |
| `users` | `id` |  | Users (needs the permission to view users) |

Mayan EDMS pages with next links, 100 at a time. It has no changed-since filter for these lists, so each stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
