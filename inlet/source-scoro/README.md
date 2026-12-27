# Inlet source: Scoro

Reads the projects, contacts, tasks, invoices, time entries and users of a [Scoro](https://www.scoro.com/) account into a warehouse, through its API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Scoro's API documentation, in the shape it documents. This source has **not been run against a real Scoro account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-scoro-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Scoro**, and fill in the form.

## Signing in

**API key**: in Scoro, open **Settings**, then **External connections**, then **API**, and make a key. Scoro wants the key and the company account ID (the first part of your Scoro address) in the body of every request, so Inlet sends them there.

**Test source** reads the first user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Company account ID | required | The first part of your Scoro address: acme for acme.scoro.com. |
| API key | required | Kept in Studio's keystore. An API key from Scoro (Settings, External connections, API). Sent in each request body, as Scoro asks. |
| Start date | none | Read records changed since this day (YYYY-MM-DD). Empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `project_id` | `modified_date` | Projects, by when they changed |
| `contacts` | `contact_id` | `modified_date` | People and companies, by when they changed |
| `tasks` | `activity_id` | `modified_date` | Tasks, by when they changed |
| `invoices` | `id` | `modified_date` | Invoices, by when they changed |
| `time_entries` | `time_entry_id` | `modified_date` | Time entries, by when they changed |
| `users` | `id` |  | Every user of the account |

Projects, contacts, tasks, invoices and time entries are read from the start date or the last saved change time (`filter.modified_date.from_date`), 100 a page. Users are read whole each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
