# Inlet source: incident.io

Reads the incidents, follow-ups, severities, incident statuses and users of an [incident.io](https://incident.io) organization into a warehouse, through incident.io's REST API (`https://api.incident.io`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from incident.io's API documentation, in the shape it documents. This source has **not been run against a real incident.io account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-incident-io-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → incident.io**, and fill in the form.

## Signing in

1. **API key**: in incident.io, **Settings → API keys**, add a key that can view incidents, follow-ups and users. It is sent as a bearer token.

**Test source** reads the key's identity (`GET /v1/identity`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An incident.io API key: in incident.io, Settings → API keys, add a key that can view incidents, follow-ups and users. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `incidents` | `id` |  | Status, severity, type and creator taken out; role assignments and custom fields as JSON |
| `follow_ups` | `id` |  |  |
| `severities` | `id` |  |  |
| `incident_statuses` | `id` |  |  |
| `users` | `id` |  |  |

The API has no filter for what changed, so every stream is read whole on each sync; incidents and users 250 a page, after the last one read; the warehouse keeps one row a record.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
