# Inlet source: Pushbullet

Reads the pushes, devices, chats and channel subscriptions of a [Pushbullet](https://www.pushbullet.com/) account into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Pushbullet's API documentation, in the shape it documents. This source has **not been run against a real Pushbullet account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-pushbullet-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Pushbullet**, and fill in the form.

## Signing in

**Access token**: in Pushbullet, open **Settings**, then **Account**, and press **Create Access Token**. It is sent in the `Access-Token` header.

**Test source** reads the signed-in user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Access token | required | Kept in Studio's keystore. An access token from Pushbullet (Settings, Account, Create Access Token), sent in the Access-Token header. |
| Start date | none | Read pushes changed from this time on (ISO, like 2025-01-01T00:00:00Z). Empty reads them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `pushes` | `iden` | `modified` | Pushes (notes, links, files) with sender, receiver and dismissed flag; deleted pushes come with active false |
| `devices` | `iden` |  | Devices of the account |
| `chats` | `iden` |  | Chats and who they are with |
| `subscriptions` | `iden` |  | Channel subscriptions |

`pushes` reads only what changed since the last sync, with `modified_after`. The other streams are read whole each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
