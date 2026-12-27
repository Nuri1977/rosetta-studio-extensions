# Inlet source: Kestra

Reads the flows, executions, triggers and namespaces of a [Kestra](https://kestra.io/) server into a warehouse, through Kestra's API v1.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Kestra's API documentation, in the shape it documents. This source has **not been run against a real Kestra account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kestra-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Kestra**, and fill in the form.

## Signing in

**Kestra address**: the address of the server, such as `https://kestra.example.com`.

**Tenant**: `main` on Kestra 0.21 and later (open source), your tenant ID on Enterprise. Leave it empty for servers older than 0.21, whose API paths have no tenant.

**User name** and **Password**: the server's basic sign-in, if it has one. **API token**: an Enterprise API token, sent as `Authorization: Bearer …`, used instead when filled in. With neither, no sign-in is sent.

**Test source** counts the flows. The password and token are kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Kestra address | required | The address of your Kestra server, such as https://kestra.example.com or http://localhost:8080. |
| Tenant | `main` | The tenant ID in the API paths: main on Kestra 0.21 and later (open source), your tenant on Enterprise. Leave empty for servers older than 0.21. |
| User name | none | The basic sign-in user (kestra.server.basic-auth), if the server has one. Leave empty to use an API token or no sign-in. |
| Password | none | Kept in Studio's keystore. The basic sign-in user's password. |
| API token | none | Kept in Studio's keystore. An Enterprise API token (service account or user). Used instead of the user name and password when filled in. |
| Start date | none | Read executions started from this date on in the first sync, such as 2026-12-01. Leave empty for every execution. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `flows` | `namespace`, `id` |  | Flows, with their tasks and triggers |
| `executions` | `id` | `start_date` | Executions, with their state and its history; read from the newest start time on |
| `triggers` | `namespace`, `flow_id`, `trigger_id` |  | Triggers of every flow, with their next run |
| `namespaces` | `namespace` |  | Namespaces that have flows |

Executions are read oldest first with Kestra's `startDate` filter. Task logs are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
