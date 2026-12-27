# Inlet source: OpenObserve

Reads the organizations, streams, users, alerts and functions of an [OpenObserve](https://openobserve.ai/) instance into a warehouse, through its REST API (`/api`). It reads the size, time range and settings of each log, metric and trace stream, not the records in them.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OpenObserve's API documentation, in the shape it documents. This source has **not been run against a real OpenObserve account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-openobserve-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OpenObserve**, and fill in the form.

## Signing in

**OpenObserve address**: your instance's address, such as `https://openobserve.example.com`, or `https://api.openobserve.ai` for OpenObserve Cloud. Studio must be able to reach it.

**Email** and **password or token**: an OpenObserve user, sent as basic sign-in; the passcode under **Ingestion** works in place of the password.

**Organization**: the organization identifier to read, `default` unless you made others.

**Test source** counts the streams of the organization. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| OpenObserve address | required | The address of OpenObserve, such as https://openobserve.example.com or https://api.openobserve.ai for the cloud service. |
| Email | required | The email of the OpenObserve user. |
| Password or token | required | Kept in Studio's keystore. The user's password, or the passcode shown under Ingestion for that user. |
| Organization | `default` | The organization identifier to read streams, users, alerts and functions from. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `identifier` |  | Organizations the user belongs to |
| `streams` | `stream_type`, `name` |  | Log, metric and trace streams, with documents, size and time range |
| `users` | `email` |  | Users of the organization and their roles |
| `alerts` | `stream_type`, `stream_name`, `name` |  | Alerts, with their conditions and destinations |
| `functions` | `name` |  | VRL functions used in pipelines and queries |

Every stream is read whole on each sync; none has a cursor. OpenObserve gives stream times in microseconds; they land as ordinary timestamps.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
