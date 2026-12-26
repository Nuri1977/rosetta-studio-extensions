# Inlet source: FireHydrant

Reads the incidents, services, environments, teams and severities of a [FireHydrant](https://firehydrant.com) organization into a warehouse, through FireHydrant's REST API (`https://api.firehydrant.io/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from FireHydrant's API documentation, in the shape it documents. This source has **not been run against a real FireHydrant account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-firehydrant-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → FireHydrant**, and fill in the form.

## Signing in

1. **API key**: in FireHydrant, **Settings → API keys**, create a bot key. It is sent as a bearer token.

**Test source** pings the API with the key (`GET /v1/ping`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A FireHydrant API key: in FireHydrant, Settings → API keys, create a bot key that can read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `incidents` | `id` |  | Milestone, severity and priority as text; tags and impacts as JSON |
| `services` | `id` |  | Owner team taken out; labels as JSON |
| `environments` | `id` |  |  |
| `teams` | `id` |  | Memberships as JSON |
| `severities` | `slug` |  | Keyed by slug |

The API has no filter for what changed that this source uses, so every stream is read whole on each sync, 100 records a page; the warehouse keeps one row a record.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
