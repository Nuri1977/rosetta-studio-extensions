# Inlet source: folk

Reads the people, companies and groups of a [folk](https://www.folk.app) CRM workspace into a warehouse, through the folk API (`https://api.folk.app/v1`), with an API key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from folk's API documentation, in the shape it documents. This source has **not been run against a real folk account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-folk-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → folk**, and fill in the form.

## Signing in

1. **API key**: in folk, **Settings → API**, create an API key for the workspace. It is sent as `Authorization: Bearer <key>`.

**Test source** asks for one group (`GET /v1/groups?limit=1`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In folk, Settings → API: create an API key for the workspace. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `people` | `id` |  | Every person, with emails, phones, companies, groups and custom field values as JSON |
| `companies` | `id` |  | Every company, with the same lists as JSON |
| `groups` | `id` |  | Every group of the workspace |

Pages come 100 records at a time, following the API's next links. The API has no filter for what changed, so every stream is read whole on each sync. Notes, reminders and deals are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
