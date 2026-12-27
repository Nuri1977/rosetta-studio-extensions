# Inlet source: Tines

Reads the stories, teams, folders and audit logs of a [Tines](https://www.tines.com/) tenant into a warehouse, through its REST API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Tines's API documentation, in the shape it documents. This source has **not been run against a real Tines account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tines-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Tines**, and fill in the form.

## Signing in

**API key**: in Tines, click your avatar, then **API keys**, and create a personal or tenant key. It is sent as a bearer token. Audit logs need a key with tenant admin rights.

**Test source** counts the teams. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Tenant domain | required | The address of your Tines tenant, such as acme.tines.com. |
| API key | required | Kept in Studio's keystore. A personal or tenant API key: your avatar → API keys in Tines. Audit logs need a tenant admin. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `stories` | `id` |  | Live stories (workflows), with their team, folder, owners and tags |
| `teams` | `id` |  | Teams, with their groups |
| `folders` | `id` |  | Folders that hold stories, credentials and resources |
| `audit_logs` | `id` |  | Who did what in the tenant, with the operation, the user and their address |

Every stream is read whole on each sync, following `meta.next_page`; pick full refresh with overwrite, or append with dedupe on `id`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
