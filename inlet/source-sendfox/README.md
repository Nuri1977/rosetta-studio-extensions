# Inlet source: SendFox

Reads the contacts, unsubscribed contacts, lists and campaigns of a [SendFox](https://sendfox.com/) account into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SendFox's API documentation, in the shape it documents. This source has **not been run against a real SendFox account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sendfox-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SendFox**, and fill in the form.

## Signing in

**Personal access token**: in SendFox, open **Settings**, then **API**, and make a personal access token. It is sent as a Bearer token.

**Test source** reads the signed-in user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Personal access token | required | Kept in Studio's keystore. A personal access token from SendFox (Settings, API), sent as a Bearer token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` |  | Contacts with their lists and unsubscribe or bounce times |
| `unsubscribes` | `id` |  | Contacts who unsubscribed |
| `lists` | `id` |  | Lists and their subscriber counts |
| `campaigns` | `id` |  | Campaigns with subject, sender, counts and send time |

Every stream is read whole each sync, so unsubscribes and sends are picked up.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
