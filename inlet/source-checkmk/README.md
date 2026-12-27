# Inlet source: Checkmk

Reads the hosts, folders and host groups of a [Checkmk](https://checkmk.com) site's setup, and the current state of every host and service from its monitoring, into a warehouse, through the Checkmk REST API (`/check_mk/api/1.0`). Checkmk runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Checkmk's API documentation, in the shape it documents. This source has **not been run against a real Checkmk account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-checkmk-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Checkmk**, and fill in the form.

## Signing in

**Site address**: your site's address with the site name, such as `https://monitor.example.com/mysite`. Studio must be able to reach it.

**Automation user** and **Automation secret**: an automation user from **Setup → Users** (such as `automation`) and its secret. They are sent as `Authorization: Bearer <user> <secret>`, and read what that user's roles can see.

**Test source** reads `/version`. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Site address | required | The address of your Checkmk site, with the site name, such as https://monitor.example.com/mysite. |
| Automation user | required | An automation user, such as automation. |
| Automation secret | required | Kept in Studio's keystore. That user's automation secret. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `hosts` | `id` |  | Hosts as set up, with folder, alias, address and labels; all attributes kept whole |
| `folders` | `id` |  | The folder tree, read from the main folder down |
| `host_groups` | `id` |  | Host groups |
| `host_states` | `name` |  | Each host's current monitoring state (0 up, 1 down, 2 unreachable) |
| `service_states` | `host_name`, `description` |  | Each service's current state (0 OK, 1 warning, 2 critical, 3 unknown), keyed by host and service |

Checkmk does not page these collections, so every stream is read whole on each sync. The state tables hold a picture of the moment of the sync; run syncs on a schedule to build a history.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
