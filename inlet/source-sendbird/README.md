# Inlet source: Sendbird

Reads the users, group channels and open channels of a [Sendbird](https://sendbird.com/) Chat application into a warehouse, through its Platform API (v3).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Sendbird's API documentation, in the shape it documents. This source has **not been run against a real Sendbird account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sendbird-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Sendbird**, and fill in the form.

## Signing in

**Application ID** and **API token**: in the Sendbird dashboard, **Settings → Application → General**. The master token or a secondary token both work; it is sent in the `Api-Token` header. The token can change the application too; this source only reads.

**Test source** lists one user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Application ID | required | The ID of the Sendbird application: Sendbird dashboard → Settings → Application → General. |
| API token | required | Kept in Studio's keystore. The master API token or a secondary token of the application, on the same page. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `user_id` |  | Users, with when they were last seen |
| `group_channels` | `channel_url` |  | Group channels (empty and frozen ones too), with their member counts and last message |
| `open_channels` | `channel_url` |  | Open channels, with their participant count and operators |

Every stream is read whole on each sync, page by page with Sendbird's `next` token, so pick full refresh with overwrite. Messages themselves are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
