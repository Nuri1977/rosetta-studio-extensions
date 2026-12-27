# Inlet source: Memos

Reads the memos (notes, normal and archived) and users of a [Memos](https://usememos.com/) server into a warehouse, through Memos' API (v1, Memos 0.22 and later).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Memos's API documentation, in the shape it documents. This source has **not been run against a real Memos account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-memos-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Memos**, and fill in the form.

## Signing in

**Memos address**: the address of the server, such as `https://memos.example.com`.

**Access token**: **Settings → My account → Access tokens → Create**. It reads the memos that user may see. Users are listed for the host or an admin; for other users that stream may come back refused.

**Test source** lists one memo. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Memos address | required | The address of your Memos server, such as https://memos.example.com. |
| Access token | required | Kept in Studio's keystore. A personal access token: Settings → My account → Access tokens → Create. It reads the memos that user may see; users are listed for a host or admin only. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `memos` | `name` |  | Memos, normal and archived, with their tags, visibility, relations and reactions |
| `users` | `name` |  | Users (host, admin or user role) |

Both streams are read whole each sync, 200 a page. A memo's key is its resource name, such as `memos/abc`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
