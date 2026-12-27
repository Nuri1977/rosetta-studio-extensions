# Inlet source: ServerPilot

Reads the servers, system users, apps and databases of a [ServerPilot](https://serverpilot.io/) account into a warehouse, through its REST API (v1).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ServerPilot's API documentation, in the shape it documents. This source has **not been run against a real ServerPilot account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-serverpilot-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ServerPilot**, and fill in the form.

## Signing in

**Client ID** and **API key**: in ServerPilot, **Account → API**. They are sent with HTTP Basic sign-in. The key can change the account too; this source only reads.

**Test source** lists the servers. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Client ID | required | Your API client ID: in ServerPilot, Account → API. |
| API key | required | Kept in Studio's keystore. The API key shown beside the client ID (Account → API). It can read and change everything on the account; this source only reads. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `servers` | `id` |  | Servers, with their last address and connection time |
| `sysusers` | `id` |  | System users, with their server |
| `apps` | `id` |  | Apps, with their domains, runtime and SSL settings |
| `dbs` | `id` |  | Databases, with their app and database user |

Every stream is read whole on each sync (the API has no paging and no change filter), so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
