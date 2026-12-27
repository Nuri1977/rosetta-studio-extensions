# Inlet source: Redash

Reads the contents of a [Redash](https://redash.io) into a warehouse: saved queries with their SQL and schedules, dashboards, alerts, data sources, users and groups, through the Redash REST API (`<server>/api`). Useful for an inventory of what Redash holds. It reads definitions, never query results, data source passwords or query API keys.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Redash's API documentation, in the shape it documents. This source has **not been run against a real Redash account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-redash-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Redash**, and fill in the form.

## Signing in

**API key**: in Redash, open your profile (**Settings → Account**) and copy the **API Key**. It is sent as `Authorization: Key <key>` and reads what that user can see; an admin's key also reads data sources and users.

**Server** is the address of your Redash, with or without `/api`.

**Test source** reads your session. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Redash, your profile (Settings → Account) → API Key. An admin key also reads data sources and users. |
| Server | required | The address of your Redash, such as https://redash.example.com. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `queries` | `id` |  | Saved queries with their SQL, schedule and tags |
| `dashboards` | `id` |  | Dashboards |
| `alerts` | `id` |  | Alerts and the query each watches |
| `data_sources` | `id` |  | Data sources, without their connection details (admin key) |
| `users` | `id` |  | Users and their groups (admin key) |
| `groups` | `id` |  | Groups and their permissions |

Every stream is read whole on each sync; queries, dashboards and users 250 a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
