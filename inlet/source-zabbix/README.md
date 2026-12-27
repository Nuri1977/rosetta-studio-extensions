# Inlet source: Zabbix

Reads the host groups, hosts, triggers, current problems, trigger events, maintenance periods and users of a [Zabbix](https://www.zabbix.com) server into a warehouse, through its JSON-RPC API (`api_jsonrpc.php`). Zabbix runs on your own servers, so the address is yours to give. It only calls `.get` methods.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Zabbix's API documentation, in the shape it documents. This source has **not been run against a real Zabbix account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-zabbix-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Zabbix**, and fill in the form.

## Signing in

**Zabbix frontend address**: the address of the Zabbix web frontend, such as `https://zabbix.example.com`; the API is `api_jsonrpc.php` under it.

**API token**: in the frontend, **Users** → **API tokens** → **Create API token** (or **User settings** → **API tokens** for your own). It is sent as a Bearer token, which needs Zabbix 6.4 or later, and kept in Studio's keystore. The token's user sees only the hosts its user groups may read; a Super admin sees everything.

**Start date**: how far back the first sync reads events.

**Test source** asks for one host group.

## Settings

| Field | Default | Notes |
|---|---|---|
| Zabbix frontend address | required | The address of the Zabbix web frontend, such as https://zabbix.example.com (the API is api_jsonrpc.php under it). |
| API token | required | Kept in Studio's keystore. An API token from Users → API tokens (Zabbix 6.4 or later). |
| Start date | none | How far back to read events on the first sync, such as 2026-01-01. Leave empty for every event Zabbix keeps. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `host_groups` | `groupid` |  | Host groups |
| `hosts` | `hostid` |  | Hosts, with their groups, interfaces and tags |
| `triggers` | `triggerid` |  | Triggers, with their hosts and tags |
| `problems` | `eventid` |  | Problems open right now, replaced each sync |
| `events` | `eventid` | `clock` | Trigger events; each sync reads from the last one on |
| `maintenances` | `maintenanceid` |  | Maintenance periods, with their hosts, groups and time periods |
| `users` | `userid` |  | Users and their roles |

Zabbix gives numbers and Unix times as text; the source turns them into numbers and times. Items and history are not read, as they can hold millions of rows.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
