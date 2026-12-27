# Inlet source: Pipeliner CRM

Reads the accounts, contacts, opportunities, leads, tasks, pipelines, steps and users of a [Pipeliner CRM](https://www.pipelinersales.com/) space into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Pipeliner's API documentation, in the shape it documents. This source has **not been run against a real Pipeliner account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-pipeliner-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Pipeliner CRM**, and fill in the form.

## Signing in

**API key**: in Pipeliner, open **Administration**, then **Unit**, **Integrations**, **API access**, and make an API key. Pipeliner shows a username, a password, the space ID and the service address (such as `eu-central.api.pipelinersales.com`); type all four. The username and password are sent with basic sign-in.

**Test source** reads the first user. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Service address | required | The service address shown with the API keys, such as eu-central.api.pipelinersales.com (Administration, Unit, Integrations, API access). |
| Space ID | required | The space ID shown with the API keys. |
| API username | required | The username of the API key (sent with basic sign-in). |
| API password | required | Kept in Studio's keystore. The password of the API key. |
| Start date | none | Read records changed since this day (YYYY-MM-DD). Empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `accounts` | `id` | `modified` | Accounts, by when they changed |
| `contacts` | `id` | `modified` | Contacts, by when they changed |
| `opportunities` | `id` | `modified` | Opportunities with their value and step |
| `leads` | `id` | `modified` | Leads, by when they changed |
| `tasks` | `id` | `modified` | Tasks, by when they changed |
| `pipelines` | `id` |  | Every pipeline |
| `steps` | `id` |  | Every pipeline step, with its percent |
| `users` | `id` |  | Every user of the space (Pipeliner's Clients) |

Accounts, contacts, opportunities, leads and tasks are read from the start date or the last saved change time (`filter[modified]` with `filter-op[modified]=gte`), oldest first, 100 a page with the `after` cursor. Pipelines, steps and users are read whole each sync. Deleted records come with `is_delete` set.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
