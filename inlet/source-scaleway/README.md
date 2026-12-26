# Inlet source: Scaleway

Reads the projects, Instance servers, Kubernetes (Kapsule) clusters and Managed Database instances of a [Scaleway](https://www.scaleway.com) organization into a warehouse, through the Scaleway API (`https://api.scaleway.com`), with an API key's secret key.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Scaleway's API documentation, in the shape it documents. This source has **not been run against a real Scaleway account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-scaleway-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Scaleway**, and fill in the form.

## Signing in

1. **Secret key**: in the Scaleway console, **IAM → API keys**, generate an API key for a user or application that can read the projects and resources, and copy its secret key. It is sent as the `X-Auth-Token` header.
2. **Zones** and **Regions**: where to look; servers live in zones (`fr-par-1`), clusters and databases in regions (`fr-par`).

**Test source** asks for one project (`GET /account/v3/projects?page_size=1`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Secret key | required | Kept in Studio's keystore. In the Scaleway console, IAM → API keys: the secret key of an API key whose user or application can read the projects and resources. |
| Zones | `fr-par-1,fr-par-2,nl-ams-1,pl-waw-1` | Comma-separated zones to list Instance servers in. |
| Regions | `fr-par,nl-ams,pl-waw` | Comma-separated regions to list Kubernetes clusters and database instances in. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  | Every project of the organization |
| `servers` | `id` |  | Every Instance server in the chosen zones, with its image and IPs as JSON |
| `kubernetes_clusters` | `id` |  | Every Kubernetes cluster in the chosen regions |
| `database_instances` | `id` |  | Every Managed Database instance in the chosen regions |

Pages come 100 records at a time. The API has no filter for what changed, so every stream is read whole on each sync. Billing and usage are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
