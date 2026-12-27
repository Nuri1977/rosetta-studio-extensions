# Inlet source: LibreNMS

Reads the devices, ports, alerts, alert rules, event log, device groups and locations of a [LibreNMS](https://www.librenms.org) network monitoring server into a warehouse, through LibreNMS's API (`/api/v0`). LibreNMS runs on your own server, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from LibreNMS's API documentation, in the shape it documents. This source has **not been run against a real LibreNMS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-librenms-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → LibreNMS**, and fill in the form.

## Signing in

**LibreNMS address**: the address you open LibreNMS at, such as `https://librenms.example.com`. Studio must be able to reach it.

**API token**: in LibreNMS, your user menu → **API** → **API Settings** → **Create API access token**. The token reads what its user can see; a global read user sees every device. It is sent in the `X-Auth-Token` header.

**Test source** reads the system details. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| LibreNMS address | required | The address you open LibreNMS at, such as https://librenms.example.com. |
| API token | required | Kept in Studio's keystore. In LibreNMS, your user menu → API → API Settings → Create API access token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `devices` | `device_id` |  | Every device, with OS, hardware, status and when it was last polled |
| `ports` | `port_id` |  | Interfaces of every device, with status, speed and counters |
| `alerts` | `id` |  | Alerts and their state (0 ok, 1 alerting, 2 acknowledged) |
| `alert_rules` | `id` |  | Alert rules |
| `eventlog` | `event_id` | `datetime` | Event log entries, 500 a page; rows older than the last sync are dropped |
| `device_groups` | `id` |  | Device groups and their rules |
| `locations` | `id` |  | Locations and their coordinates |

LibreNMS gives event log times without a time zone, in the server's own zone; they are written as if they were UTC. Apart from the event log, every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
