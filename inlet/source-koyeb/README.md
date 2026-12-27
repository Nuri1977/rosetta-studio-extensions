# Inlet source: Koyeb

Reads the apps, services, deployments, instances, domains and the list of secrets of a [Koyeb](https://www.koyeb.com) organization into a warehouse, through the Koyeb REST API (`https://app.koyeb.com/v1`). Secret values are never read, only their names.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Koyeb's API documentation, in the shape it documents. This source has **not been run against a real Koyeb account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-koyeb-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Koyeb**, and fill in the form.

## Signing in

**API token**: in the Koyeb control panel, **Organization settings → API → Create API access token**. It is sent as `Authorization: Bearer <token>` and reads the organization it was made in.

**Test source** reads your profile. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In the Koyeb control panel, Organization settings → API → Create API access token. It reads the organization it was made in. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `apps` | `id` |  | Each app and its domains |
| `services` | `id` |  | Web, worker and database services |
| `deployments` | `id` |  | Every deployment, with its definition as JSON |
| `instances` | `id` |  | Running and past instances |
| `domains` | `id` |  | Koyeb and custom domains |
| `secrets` | `id` |  | Names and types only, never the values |

Every stream is read whole on each sync, 100 at a time with `limit` and `offset`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
