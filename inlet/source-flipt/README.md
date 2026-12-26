# Inlet source: Flipt

Reads the namespaces, feature flags and segments of a [Flipt](https://www.flipt.io) server into a warehouse, through its REST API (`<your server>/api/v1`), with a client token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Flipt's API documentation, in the shape it documents. This source has **not been run against a real Flipt account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-flipt-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Flipt**, and fill in the form.

## Signing in

1. **Flipt URL**: the address of your Flipt server.
2. **Client token**: a static client token from **Settings → API Tokens** in the Flipt UI, sent as `Authorization: Bearer <token>`. Leave it empty if the server runs without authentication (the header then goes out empty and the server ignores it).

**Test source** asks for one namespace (`GET /api/v1/namespaces?limit=1`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Flipt URL | required | The address of your Flipt server, such as https://flipt.example.com. |
| Client token | none | Kept in Studio's keystore. A static client token (Settings → API Tokens in the Flipt UI). Leave empty if the server has authentication switched off. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `namespaces` | `key` |  | Every namespace |
| `flags` | `namespace_key`, `key` |  | Every flag of every namespace, with its variants as JSON; keyed by namespace and flag key |
| `segments` | `namespace_key`, `key` |  | Every segment of every namespace, with its constraints as JSON |

Pages come 100 records at a time. The API has no filter for what changed, so every stream is read whole on each sync. Rules and rollouts are not read. This reads the v1 REST API of Flipt v1 servers.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
