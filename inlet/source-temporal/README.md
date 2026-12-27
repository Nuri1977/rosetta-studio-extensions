# Inlet source: Temporal

Reads the namespaces, workflow executions and schedules of a [Temporal](https://temporal.io/) service, self-hosted or Temporal Cloud, into a warehouse, through the frontend's HTTP API (`/api/v1`, Temporal Server 1.22 or later). Each workflow's type, status, times and history size land as columns; payloads are not decoded.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Temporal's API documentation, in the shape it documents. This source has **not been run against a real Temporal account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-temporal-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Temporal**, and fill in the form.

## Signing in

**HTTP API address**: the frontend's HTTP API (port 7243 by default), such as `https://temporal.example.com:7243`, or a Temporal Cloud namespace endpoint. The gRPC port (7233) does not work. Studio must be able to reach it.

**API key**: a Temporal Cloud API key, or a bearer token your server accepts, sent as `Authorization: Bearer …`. Leave it empty for a server without sign-in. Servers that only take mTLS client certificates are not supported.

**Namespace**: the namespace whose workflows and schedules are read.

**Test source** reads the namespace and its state. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| HTTP API address | required | The address of the Temporal frontend's HTTP API (port 7243 by default), such as https://temporal.example.com:7243, or a Temporal Cloud namespace endpoint. |
| API key | none | Kept in Studio's keystore. A Temporal Cloud API key, or a bearer token your server accepts. Leave empty for a server without sign-in. |
| Namespace | required | The namespace whose workflows and schedules are read, such as default or payments.abc12. |
| Workflows from | none | The first sync reads workflows that started on or after this day. Leave empty for all. |
| Look back (days) | `1` | Each sync reads workflows that started this many days before the last one saved again, so ones that were running are updated when they close. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `namespaces` | `id` |  | Namespaces the key can see, with retention and state |
| `workflows` | `workflow_id`, `run_id` | `start_time` | Workflow executions of the namespace, read from the last start time saved |
| `schedules` | `schedule_id` |  | Schedules of the namespace, with their spec and next runs |

Workflows are found with the visibility query `StartTime >= …` and read again from **Look back** days before the last start time saved, so ones that were running are updated when they close. Status values drop Temporal's `WORKFLOW_EXECUTION_STATUS_` prefix, so they read `RUNNING`, `COMPLETED` and so on.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
