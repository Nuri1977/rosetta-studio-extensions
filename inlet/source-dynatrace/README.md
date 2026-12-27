# Inlet source: Dynatrace

Reads the problems, events, audit logs, monitored hosts and services, and SLOs of a [Dynatrace](https://www.dynatrace.com/) environment, SaaS or Managed, into a warehouse, through the Environment API v2. Metrics and logs are not read.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Dynatrace's API documentation, in the shape it documents. This source has **not been run against a real Dynatrace account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-dynatrace-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Dynatrace**, and fill in the form.

## Signing in

**Environment address**: such as `https://abc12345.live.dynatrace.com` for SaaS (an `apps.dynatrace.com` address works too), or `https://{your-domain}/e/{environment-id}` for Managed.

**Access token**: made under **Access tokens** in Dynatrace, with the scopes `problems.read`, `events.read`, `auditLogs.read`, `entities.read` and `slo.read`. It is sent as `Authorization: Api-Token …`.

**Test source** counts the problems of the last day. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Environment address | required | The address of the environment, such as https://abc12345.live.dynatrace.com, or https://{your-domain}/e/{environment-id} for Managed. |
| Access token | required | Kept in Studio's keystore. An access token with the scopes problems.read, events.read, auditLogs.read, entities.read and slo.read. |
| Read from | none | The first sync reads problems, events and audit logs from this day. Leave empty for the last 30 days. |
| Look back (days) | `3` | Each sync reads problems that started this many days before the last one saved again, so open ones are updated when they close. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `problems` | `problem_id` | `start_time` | Problems with impact, severity, status and affected entities, read from the last start time saved, with a look-back |
| `events` | `event_id` | `start_time` | Events on monitored entities, read the same way |
| `audit_logs` | `log_id` | `timestamp` | Audit log entries, read from the last time saved |
| `hosts` | `entity_id` |  | Monitored hosts seen in the last year, with properties and tags |
| `services` | `entity_id` |  | Monitored services seen in the last year, with properties and tags |
| `slos` | `id` |  | Service-level objectives with their current status and error budget |

Open problems and events have no end time. Problems and events are read again from **Look back** days before the last start time saved, so ones that were open are updated when they close. With no **Read from** day, the first sync starts 30 days back; Dynatrace keeps problems and events for a limited time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
