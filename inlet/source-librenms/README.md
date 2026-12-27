# Inlet source: LibreNMS

Reads the devices, ports, alerts, alert rules, device groups, locations and event log of a [LibreNMS](https://www.librenms.org) network monitoring server into a warehouse, through its API (`/api/v0`). LibreNMS runs on your own server, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from LibreNMS's API documentation, in the shape it documents. This source has **not been run against a real LibreNMS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-librenms-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → LibreNMS**, and fill in the form.

## Signing in

**Server address**: the address you open LibreNMS at, such as `https://librenms.example.com`. Studio must be able to reach it.

**API token**: in LibreNMS, the gear menu → **API → API Settings → Create API access token**. The token reads what its user can see, so a read-only admin user sees every device.

**Test source** reads the system information (`/api/v0/system`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address you open LibreNMS at, such as https://librenms.example.com. |
| API token | required | Kept in Studio's keystore. In LibreNMS, the gear menu → API → API Settings → Create API access token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `devices` | `device_id` |  | Every device, enabled or not, with its OS, hardware, status and location |
| `ports` | `port_id` |  | Every port, with its type, speed, state and traffic rates |
| `alerts` | `id` |  | Alerts in every state, with their rule and device |
| `alert_rules` | `id` |  | Alert rules |
| `device_groups` | `id` |  | Device groups and their rules |
| `locations` | `id` |  | Locations and their coordinates |
| `event_log` | `event_id` | `datetime` | The event log, oldest first, read again from the last saved entry |

LibreNMS gives event log times in the server's own time zone without saying which; they are stored as given. The event log is asked for from the time of the last saved entry (that entry comes again and is dropped).

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
