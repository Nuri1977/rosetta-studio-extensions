# Inlet source: Clockodo

Reads the customers, projects, services, users and time entries of a [Clockodo](https://www.clockodo.com) company into a warehouse, through the Clockodo API (`https://my.clockodo.com/api`), with your email address and API key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Clockodo's API documentation, in the shape it documents. This source has **not been run against a real Clockodo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-clockodo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Clockodo**, and fill in the form.

## Signing in

1. **Email**: the address you sign in to Clockodo with. It is sent as `X-ClockodoApiUser`, and also in `X-Clockodo-External-Application` (`Rosetta Inlet;<email>`), which Clockodo asks every app to send.
2. **API key**: in Clockodo, **My area → Personal data**. It is sent as `X-ClockodoApiKey`.

**Test source** lists the users (`GET /v2/users`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Email | required | The email address you sign in to Clockodo with. It is also sent to Clockodo to name this connection, as Clockodo asks of every app. |
| API key | required | Kept in Studio's keystore. In Clockodo, My area → Personal data: the API key. |
| Start date | none | Read time entries from this day on (YYYY-MM-DD). Empty starts a year ago. |
| Look back (days) | `30` | Each sync reads this many days of time entries again, to pick up entries changed after they were read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `customers` | `id` |  | Every customer |
| `projects` | `id` |  | Every project, with its customer and budget |
| `services` | `id` |  | Every service (activity type) |
| `users` | `id` |  | Every user (co-worker) |
| `entries` | `id` | `time_since` | Time entries, read in 30-day windows by start time; each sync starts again **Look back** days before the latest entry read |

The first sync reads time entries from **Start date** (or a year ago). Entries changed or added further back than **Look back** after they were read are not picked up until a full refresh. Customers, projects, services and users are read whole on each sync. Absences and reports are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
