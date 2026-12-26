# Inlet source: Short.io

Reads the domains and short links of a [Short.io](https://short.io) account into a warehouse, through the Short.io API (`https://api.short.io`), with a secret API key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Short.io's API documentation, in the shape it documents. This source has **not been run against a real Short.io account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-short-io-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Short.io**, and fill in the form.

## Signing in

1. **Secret API key**: in Short.io, **Integrations & API → API**, create a secret key. It is sent as the `authorization` header, with no scheme. A public key cannot list links.

**Test source** lists the domains (`GET /api/domains`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Secret API key | required | Kept in Studio's keystore. In Short.io, Integrations & API → API: create a secret key (not a public key). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `domains` | `id` |  | Every domain of the account |
| `links` | `id_string` |  | Every short link of every domain, read 150 at a time; `domain_id` says which domain |

The API has no filter for what changed, so both streams are read whole on each sync. Click statistics come from a separate statistics API and are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
