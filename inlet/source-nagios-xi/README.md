# Inlet source: Nagios XI

Reads the host and service status, state history, comments and scheduled downtimes of a [Nagios XI](https://www.nagios.com/products/nagios-xi/) server into a warehouse, through its REST API (`/nagiosxi/api/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Nagios XI's API documentation, in the shape it documents. This source has **not been run against a real Nagios XI account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nagios-xi-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Nagios XI**, and fill in the form.

## Signing in

**Nagios XI address**: the address of the server, such as `https://nagios.example.com/nagiosxi` (`/nagiosxi` is added when it is missing).

**API key**: the user menu → **My Account** → **API Key**. The user needs API access (**Admin → Manage Users**), and reads the hosts and services that user may see.

**Test source** lists the host status and counts the hosts. The key is sent as the `apikey` query parameter and kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Nagios XI address | required | The address of your Nagios XI server, such as https://nagios.example.com/nagiosxi. |
| API key | required | Kept in Studio's keystore. The API key of a Nagios XI user with API access: the user menu → My Account → API Key. |
| Start date | none | Read state history from this date on in the first sync, such as 2026-01-01. Leave empty for the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `host_status` | `host_object_id` |  | Current status of each host (state 0 up, 1 down, 2 unreachable) |
| `service_status` | `service_object_id` |  | Current status of each service (state 0 OK, 1 warning, 2 critical, 3 unknown) |
| `state_history` | `statehistory_id` | `state_time` | State changes of hosts and services (objecttype_id 1 host, 2 service) |
| `comments` | `comment_id` |  | Comments on hosts and services |
| `downtimes` | `scheduleddowntime_id` |  | Scheduled downtimes |

Nagios XI gives times as server-local text (`2026-01-01 00:00:00`), so they are kept as text. The first sync reads state history from the start date, or the last 30 days.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
