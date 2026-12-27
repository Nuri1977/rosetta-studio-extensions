# Inlet source: Gotify

Reads a [Gotify](https://gotify.net) push notification server into a warehouse: the messages it keeps, the applications that send them, the clients that receive them, and its plugins, through the Gotify REST API. Application, client and plugin tokens are never read.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Gotify's API documentation, in the shape it documents. This source has **not been run against a real Gotify account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-gotify-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Gotify**, and fill in the form.

## Signing in

**Client token**: in the Gotify web UI, **Clients → Create client**, then copy the new client's token. It is sent in the `X-Gotify-Key` header and reads the messages of the user it belongs to. An application token can only send messages, so it will not work here.

**Server** is the address of your Gotify.

**Test source** reads your user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Client token | required | Kept in Studio's keystore. In the Gotify web UI, Clients → Create client, then copy its token. An application token cannot read messages. |
| Server | required | The address of your Gotify, such as https://push.example.com. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `messages` | `id` |  | Messages the server still keeps, newest first |
| `applications` | `id` |  | Applications that send messages (no tokens) |
| `clients` | `id` |  | Clients that receive them (no tokens) |
| `plugins` | `id` |  | Installed plugins |

Every stream is read whole on each sync; messages come 200 at a time through the `paging.next` link. A message deleted in Gotify stays in the warehouse until a full refresh.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
