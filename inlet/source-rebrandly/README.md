# Inlet source: Rebrandly

Reads the branded short links (with click counts), domains, tags and workspaces of a [Rebrandly](https://www.rebrandly.com) account into a warehouse, through its REST API (`https://api.rebrandly.com/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Rebrandly's API documentation, in the shape it documents. This source has **not been run against a real Rebrandly account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-rebrandly-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Rebrandly**, and fill in the form.

## Signing in

1. **API key**: in Rebrandly, **Account → API keys → New API key**. It is sent in the `apikey` header.
2. **Workspace ID** (optional): to read a workspace other than your main one; sent in the `workspace` header.

**Test source** reads your account. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Rebrandly, Account → API keys → New API key. |
| Workspace ID | none | Leave empty for your main workspace, or paste the ID of another workspace (Workspaces → the workspace → its ID in the address). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `links` | `id` |  | Every link, newest first, with clicks and sessions so far |
| `domains` | `id` |  | Branded and Rebrandly domains |
| `tags` | `id` |  |  |
| `workspaces` | `id` |  | Workspaces you can open |

Lists are read 25 at a time, each page after the last link of the one before. The API has no filter for what changed, so every stream is read whole on each sync, which also refreshes click counts.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
