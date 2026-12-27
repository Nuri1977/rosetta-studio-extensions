# Inlet source: Prometheus

Reads the scrape targets, firing and pending alerts, and alerting and recording rules of a [Prometheus](https://prometheus.io) server into a warehouse, with the result of one PromQL instant query that you give, through Prometheus's HTTP API (`/api/v1`). It also works with servers that answer the same API, as long as they have these endpoints. Prometheus runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Prometheus's API documentation, in the shape it documents. This source has **not been run against a real Prometheus account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-prometheus-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Prometheus**, and fill in the form.

## Signing in

**Prometheus address**: the address you open Prometheus at, such as `http://prometheus.example.com:9090`, with its route prefix if it has one. Studio must be able to reach it.

Prometheus has no sign-in of its own unless basic auth is set in its web config file. Fill in **Username** and **Password** for basic auth, or **Bearer token** for a proxy that asks for one; leave them empty otherwise. The token wins if both are given.

**PromQL query**: an instant query, such as `up` or `sum by (job) (rate(http_requests_total[5m]))`. Its result is written to `query_results` on each sync.

**Test source** reads the build info. The password and token are kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Prometheus address | required | The address you open Prometheus at, such as http://prometheus.example.com:9090 (with its route prefix if it has one). |
| Bearer token | none | Kept in Studio's keystore. A token for a proxy in front of Prometheus that asks for one. Leave empty if none. |
| Username | none | For basic auth (web.yml basic_auth_users or a proxy). Leave empty if none. |
| Password | none | Kept in Studio's keystore. The basic auth password. |
| PromQL query | `up` | An instant query whose result is written to query_results on each sync, such as up. Leave as up if you only want targets, alerts and rules. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `targets` | `scrape_pool`, `scrape_url` |  | Active scrape targets and their health |
| `alerts` | `alert_key` |  | Alerts that are firing or pending now; keyed by their labels |
| `rules` | `file`, `group_name`, `name`, `query` |  | Alerting and recording rules, with their group and file |
| `query_results` | `series` |  | One row per series of the instant query, with its value now |

Every stream is read whole on each sync; Prometheus does not page these lists. This source does not read range queries or the raw series store.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
