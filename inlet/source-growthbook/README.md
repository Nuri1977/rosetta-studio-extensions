# Inlet source: GrowthBook

Reads the feature flags, experiments, metrics, projects and environments of a [GrowthBook](https://www.growthbook.io) organization into a warehouse, through GrowthBook's REST API (`https://api.growthbook.io/api/v1`, or your own host).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from GrowthBook's API documentation, in the shape it documents. This source has **not been run against a real GrowthBook account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-growthbook-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → GrowthBook**, and fill in the form.

## Signing in

1. **Secret key**: in GrowthBook, **Settings → API Keys → New secret key**, with the readonly role. It is sent as `Authorization: Bearer <key>`.
2. **API host**: leave as is for GrowthBook Cloud; for a self-hosted GrowthBook, the address of its API.

**Test source** counts your projects. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Secret key | required | Kept in Studio's keystore. In GrowthBook, Settings → API Keys → New secret key with the readonly role. It starts with secret_. |
| API host | `https://api.growthbook.io` | For self-hosted GrowthBook, the address of its API (such as https://growthbook-api.example.com). Leave as is for GrowthBook Cloud. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `features` | `id` |  | Feature flags with their default value and the rules of each environment as JSON |
| `experiments` | `id` |  | Experiments with variations, phases and the result summary as JSON |
| `metrics` | `id` |  |  |
| `projects` | `id` |  |  |
| `environments` | `id` |  | One read, the list is short |

The API has no filter for what changed, so every stream is read whole on each sync, 100 records a page by offset; the warehouse keeps one row a record.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
