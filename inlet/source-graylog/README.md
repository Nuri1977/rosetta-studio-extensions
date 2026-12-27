# Inlet source: Graylog

Reads the streams, index sets, inputs, users, dashboards and saved searches (views), event definitions and events of a [Graylog](https://graylog.org) server into a warehouse, through Graylog's REST API (`/api`). Graylog runs on your own servers, so the address is yours to give. It reads events (alerts and other events), not the log messages themselves.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Graylog's API documentation, in the shape it documents. This source has **not been run against a real Graylog account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-graylog-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Graylog**, and fill in the form.

## Signing in

**Graylog address**: the address you open Graylog at, such as `https://graylog.example.com:9000`. Studio must be able to reach it.

**API token**: in Graylog, **System** → **Users and Teams** → your user (or a reader user) → **Edit tokens** → **Create Token**. It is sent the way Graylog asks: with basic auth, the token as the username and `token` as the password. It reads what its user may see.

**Events start date**: leave empty to read the last 30 days of events on the first sync.

**Test source** reads the system overview. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Graylog address | required | The address you open Graylog at, such as https://graylog.example.com:9000. |
| API token | required | Kept in Studio's keystore. In Graylog, System → Users and Teams → your user → Edit tokens → Create Token. |
| Events start date | none | Read events from this day on. Leave empty for the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `streams` | `id` |  | Streams and their rules |
| `index_sets` | `id` |  | Index sets, with shards, replicas and rotation and retention strategies |
| `inputs` | `id` |  | Inputs (their settings are left out, since they can hold secrets) |
| `users` | `id` |  | Users, with roles and status |
| `views` | `id` |  | Dashboards and saved searches |
| `event_definitions` | `id` |  | Event definitions, with their conditions and notifications |
| `events` | `id` | `timestamp` | Events and alerts, oldest first from the last sync on, read with the events search (a POST that reads only) |

Apart from events, every stream is read whole on each sync. Graylog keeps events only as long as the events index set's retention, so sync more often than that to keep every event.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
