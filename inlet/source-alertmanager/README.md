# Inlet source: Alertmanager

Reads the alerts, silences and alert groups of a [Prometheus Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/) into a warehouse, through its HTTP API v2 (`/api/v2`). Alertmanager runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Alertmanager's API documentation, in the shape it documents. This source has **not been run against a real Alertmanager account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-alertmanager-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Alertmanager**, and fill in the form.

## Signing in

**Alertmanager address**: the address of your Alertmanager, such as `http://alertmanager.example.com:9093`. Studio must be able to reach it.

Alertmanager has no sign-in of its own. When it sits behind a proxy, or uses basic authentication in its web config file, fill in a **Bearer token** or a **Username** and **Password**; otherwise leave them empty.

**Test source** reads `/api/v2/status`. The token and password are kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Alertmanager address | required | The address of your Alertmanager, such as http://alertmanager.example.com:9093. |
| Bearer token | none | Kept in Studio's keystore. A token for a proxy in front of Alertmanager that wants one. Leave empty when there is none. |
| Username | none | For basic authentication (web.config.file or a proxy), instead of a token. |
| Password | none | Kept in Studio's keystore. That user's password. |
| Include silenced and inhibited alerts | `true` | Read silenced and inhibited alerts too, not only active ones. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `alerts` | `fingerprint` |  | Alerts Alertmanager holds now, with their labels, state and receivers |
| `silences` | `id` |  | Every silence, including expired ones Alertmanager still keeps |
| `alert_groups` | `group_key`, `fingerprint` |  | Each alert in each notification group, with the group's receiver and labels |

Alertmanager does not page these lists or filter them by time, so every stream is read whole on each sync. Alerts that have resolved drop out of Alertmanager after a while, so the table keeps the last state it saw for them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
