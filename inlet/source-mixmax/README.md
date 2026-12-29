# Inlet source: Mixmax

Reads the sequences, templates and unsubscribes of a [Mixmax](https://www.mixmax.com/) account into a warehouse, through its REST API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Mixmax's API documentation, in the shape it documents. This source has **not been run against a real Mixmax account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mixmax-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Mixmax**, and fill in the form.

## Signing in

**API token**: in Mixmax, **Settings → Integrations → API**, then create a personal token. It is sent in the `X-API-Token` header.

**Test source** reads the signed-in user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Mixmax personal API token: Settings → Integrations → API. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `sequences` | `id` |  | Every sequence in personal and shared folders, with its stage ids and settings |
| `templates` | `id` |  | Templates and snippets, with their subject and body |
| `unsubscribes` | `id` |  | Addresses that unsubscribed, with the sequence or message they came from |

The streams are read whole on each sync; pick full refresh with overwrite, or append with dedupe on `id`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
