# Inlet source: Statsig

Reads the feature gates, experiments, dynamic configs, segments and layers of a [Statsig](https://statsig.com) project into a warehouse, through Statsig's Console API (`https://statsigapi.net/console/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Statsig's API documentation, in the shape it documents. This source has **not been run against a real Statsig account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-statsig-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Statsig**, and fill in the form.

## Signing in

1. **Console API key**: in Statsig, **Project Settings → Keys & Environments → Console API keys**, read-only. A key reads one project. It is sent in the `STATSIG-API-KEY` header.

**Test source** counts your feature gates. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Console API key | required | Kept in Studio's keystore. In Statsig, Project Settings → Keys & Environments → Console API keys, with read-only access. It starts with console-. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `gates` | `id` |  | Feature gates with their rules as JSON |
| `experiments` | `id` |  | Status, allocation, groups and primary metrics |
| `dynamic_configs` | `id` |  | Default value and rules as JSON |
| `segments` | `id` |  |  |
| `layers` | `id` |  | Layers with their parameters and experiments as JSON |

The Console API has no filter for what changed, so every stream is read whole on each sync, 100 records a page; the warehouse keeps one row a record. It reads definitions, not exposures or metric results.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
