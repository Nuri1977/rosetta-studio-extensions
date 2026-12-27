# Inlet source: Ploi

Reads the servers, sites and databases of a [Ploi](https://ploi.io/) account into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Ploi's API documentation, in the shape it documents. This source has **not been run against a real Ploi account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ploi-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Ploi**, and fill in the form.

## Signing in

**API token**: in Ploi, **Profile → API keys → New token**. Give it the read scopes for servers, sites and databases; it is sent as a bearer token.

**Test source** counts the servers. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Ploi API token: Profile → API keys → New token, with the read scopes for servers, sites and databases. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `servers` | `id` |  | Servers, with their PHP and MySQL versions |
| `sites` | `id` |  | The sites of each server, with their project type and disk use |
| `databases` | `id` |  | The databases of each server |

Sites and databases are read server by server. Every stream is read whole on each sync (the API has no change filter), so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
