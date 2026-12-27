# Inlet source: Livestorm

Reads the events (webinars and meetings), their sessions and the team members of a [Livestorm](https://livestorm.co/) workspace into a warehouse, through its Public API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Livestorm's API documentation, in the shape it documents. This source has **not been run against a real Livestorm account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-livestorm-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Livestorm**, and fill in the form.

## Signing in

**API token**: in Livestorm, **Account settings → Integrations → Public API**, generate a token. It is sent in the `Authorization` header as it is, as Livestorm asks.

**Test source** calls the API's ping. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Livestorm API token: Account settings → Integrations → Public API → Generate a token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `events` | `id` |  | One row per event, with its status, owner, number of sessions and recording settings |
| `sessions` | `id` |  | One row per session of an event, with its times, status and number of registrants and attendees |
| `users` | `id` |  | One row per team member of the workspace |

The API answers JSON:API lists (id, type, attributes); the source takes the attributes as columns. All streams are read whole on every sync, 100 a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
