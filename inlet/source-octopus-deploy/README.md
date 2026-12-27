# Inlet source: Octopus Deploy

Reads the spaces, projects, environments, deployment targets, releases and deployments of an [Octopus Deploy](https://octopus.com) server into a warehouse, through its REST API (`<your Octopus>/api`). It works with Octopus Cloud and self-hosted Octopus Server.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Octopus Deploy's API documentation, in the shape it documents. This source has **not been run against a real Octopus Deploy account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-octopus-deploy-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Octopus Deploy**, and fill in the form.

## Signing in

**Octopus address**: the address you open Octopus at, such as `https://mycompany.octopus.app`.

**API key**: in Octopus, open your profile → **My API Keys → New API key**. It starts with `API-`. A user with read rights in every space is enough; a service account works well.

**Test source** reads the signed-in user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Octopus address | required | The address you open Octopus at, such as https://mycompany.octopus.app. |
| API key | required | Kept in Studio's keystore. In Octopus, your profile → My API Keys → New API key (it starts with API-). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `spaces` | `id` |  | Spaces |
| `projects` | `id` |  | Projects in each space |
| `environments` | `id` |  | Environments in each space |
| `deployment_targets` | `id` |  | Deployment targets (machines), with health and roles |
| `releases` | `id` |  | Releases of each project |
| `deployments` | `id` |  | Deployments, with release, environment and who deployed |

Every stream but spaces is read space by space. Lists page with skip and take (100). The API has no changed-since filter on them, so every stream is a full refresh. Variables and sensitive values are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
