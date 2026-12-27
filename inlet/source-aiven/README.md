# Inlet source: Aiven

Reads the projects, services, project members, VPCs and integration endpoints of an [Aiven](https://aiven.io) organization into a warehouse, through the Aiven API (`api.aiven.io/v1`). It reads the API's metadata about your services, not the data inside them.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Aiven's API documentation, in the shape it documents. This source has **not been run against a real Aiven account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-aiven-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Aiven**, and fill in the form.

## Signing in

**API token**: in the Aiven Console, your user menu → **Tokens → Generate token**, or the token of an application user. The source reads every project the token can see.

**Test source** reads the signed-in user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. In the Aiven Console, your user menu → Tokens → Generate token, or an application user's token. It reads every project it can see. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `project_name` |  | Projects, with billing group and default cloud |
| `services` | `project`, `service_name` |  | Services of every project (Kafka, PostgreSQL and the rest), with plan, cloud and state |
| `project_users` | `project`, `user_email` |  | Members of every project, with their role |
| `vpcs` | `project`, `project_vpc_id` |  | Project VPCs |
| `integration_endpoints` | `project`, `endpoint_id` |  | Integration endpoints of every project (no secrets) |

The API's lists are not paged and have no changed-since filter, so every stream is read whole on each sync. Keys of the per-project streams include `project`.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
