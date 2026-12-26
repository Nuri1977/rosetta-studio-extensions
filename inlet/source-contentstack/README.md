# Inlet source: Contentstack

Reads the content types, published entries and assets of a [Contentstack](https://www.contentstack.com) stack into a warehouse, through the Content Delivery API (`https://cdn.contentstack.io/v3` or your region's host), with the stack API key and a delivery token.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Contentstack's API documentation, in the shape it documents. This source has **not been run against a real Contentstack account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-contentstack-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Contentstack**, and fill in the form.

## Signing in

1. **Stack API key**: in Contentstack, **Settings → Stack**.
2. **Delivery token**: **Settings → Tokens → Delivery Tokens**, a token for the environment to read. It is sent as the `access_token` header, the API key as `api_key`.
3. **Environment**: the publishing environment, such as `production`.
4. **Delivery host**: `cdn.contentstack.io` (North America, the default), `eu-cdn.contentstack.com` (Europe), or your region's host.

**Test source** asks for one content type (`GET /v3/content_types?limit=1`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Stack API key | required | In Contentstack, Settings → Stack: the stack's API key. |
| Delivery token | required | Kept in Studio's keystore. Settings → Tokens → Delivery Tokens: a token for the environment to read. |
| Environment | required | The publishing environment to read, such as production. |
| Delivery host | `cdn.contentstack.io` | cdn.contentstack.io for North America, eu-cdn.contentstack.com for Europe, or your region's delivery host. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `content_types` | `uid` |  | Every content type of the stack, with its field schema as JSON |
| `entries` | `content_type_uid`, `uid` |  | The entries published to the environment, for every content type, keyed by content type and entry UID; the whole entry as JSON in `data` |
| `assets` | `uid` |  | The assets published to the environment |

Entries of every content type are kept in one `entries` table, with the whole entry as JSON in `data`, so content types of any shape load. The Content Delivery API serves only what is published to the environment; every stream is read whole on each sync, 100 records a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
