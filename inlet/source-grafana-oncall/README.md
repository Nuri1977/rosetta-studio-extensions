# Inlet source: Grafana OnCall

Reads the alert groups, integrations, escalation chains, schedules, users and teams of [Grafana OnCall](https://grafana.com/products/cloud/irm/) (in Grafana Cloud IRM, or a self-hosted OnCall) into a warehouse, through its HTTP API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Grafana OnCall's API documentation, in the shape it documents. This source has **not been run against a real Grafana OnCall account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-grafana-oncall-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Grafana OnCall**, and fill in the form.

## Signing in

**API address and token**: in Grafana, open OnCall (or IRM), then **Settings**, then **Admin & API**. Copy the API address shown there (such as `https://oncall-prod-us-central-0.grafana.net/oncall`) and make an API token. The token is sent in the `Authorization` header as is.

**Test source** lists the teams. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API address | required | The OnCall API address from OnCall settings (Admin & API), such as https://oncall-prod-us-central-0.grafana.net/oncall. |
| API token | required | Kept in Studio's keystore. An OnCall API token (Admin & API, Create). Sent in the Authorization header as is. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `alert_groups` | `id` |  | Every alert group, with when it was acknowledged and resolved |
| `integrations` | `id` |  | Every integration, with its default escalation chain |
| `escalation_chains` | `id` |  | Every escalation chain |
| `schedules` | `id` |  | Every on-call schedule, with who is on call now |
| `users` | `id` |  | Every OnCall user |
| `teams` | `id` |  | Every team |

Every stream is read whole each sync (the OnCall API has no changed-since filter), 50 a page, following the `next` link.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
