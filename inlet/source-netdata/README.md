# Inlet source: Netdata

Reads the node details, charts, alerts and alert log of a [Netdata](https://www.netdata.cloud) Agent into a warehouse, through the Agent's own REST API (`/api/v1`). It reads what the charts are, not their metric values. Each Agent is read on its own; a Netdata parent also answers for its child nodes' charts.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Netdata's API documentation, in the shape it documents. This source has **not been run against a real Netdata account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-netdata-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Netdata**, and fill in the form.

## Signing in

**Agent address**: the address of the Netdata Agent, such as `http://192.168.1.10:19999`. Studio must be able to reach it. A plain Agent asks for no sign-in.

**Bearer token**: only when a proxy in front of the Agent asks for one; it is sent as a bearer token and kept in Studio's keystore.

**Test source** reads the Agent's details.

## Settings

| Field | Default | Notes |
|---|---|---|
| Agent address | required | The address of the Netdata Agent, such as http://192.168.1.10:19999. |
| Bearer token | none | Kept in Studio's keystore. Only if a proxy in front of the Agent asks for a bearer token. Leave empty for a plain Agent. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `info` | `uid` |  | One row: version, operating system and hardware of the node |
| `charts` | `id` |  | Every chart the Agent collects, with its dimensions |
| `alerts` | `key` |  | Every configured alert and its current status |
| `alert_log` | `unique_id` |  | Alert status changes the Agent still keeps |

The Agent's API has no paging or change filter, so every stream is read whole on each sync. The alert log holds only the most recent changes the Agent keeps.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
