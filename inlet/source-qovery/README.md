# Inlet source: Qovery

Reads the inventory of a [Qovery](https://www.qovery.com/) account into a warehouse: which organizations, projects and environments exist (development, staging, production, preview) and the applications deployed in each, with their resources, instance counts and Git source.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Qovery's API documentation, in the shape it documents. This source has **not been run against a real Qovery account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-qovery-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Qovery**, and fill in the form.

## Signing in

An **API token**, sent as Authorization: Token followed by the token. Make one in the Qovery console under Organization settings → API token; the Viewer role is enough.

**Test source** lists the organizations the token reaches.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A Qovery organization API token: Organization settings → API token → Add new (the Viewer role is enough), or qovery token in the CLI. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `organizations` | `id` |  | Organizations the token reaches |
| `projects` | `id` |  | Projects of each organization, with how many environments each has |
| `environments` | `id` |  | Environments of each organization, with their mode (DEVELOPMENT, STAGING, PRODUCTION, PREVIEW) and project |
| `applications` | `id` |  | Applications of each environment, with CPU (millicores), memory (MB), instance counts, auto-deploy and the Git repository and branch they deploy from |

Projects and environments are read per organization, and applications per environment. Every stream is read whole on each sync; the Qovery API does not page these lists.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
