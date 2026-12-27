# Inlet source: Argo CD

Reads the applications (with sync and health status), their deployment history, projects, clusters and repositories of an [Argo CD](https://argo-cd.readthedocs.io) server into a warehouse, through its API (`/api/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Argo CD's API documentation, in the shape it documents. This source has **not been run against a real Argo CD account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-argo-cd-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Argo CD**, and fill in the form.

## Signing in

**Argo CD address**: the address you open the Argo CD web interface at.

**API token**: in Argo CD, **Settings** → **Accounts** → an account with the `apiKey` capability → **Generate New**, or `argocd account generate-token`. Read access to applications, projects, clusters and repositories is enough. Argo CD only lists what the account is allowed to see.

**Test source** reads who the token signs in as. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Argo CD address | required | The address you open the Argo CD web interface at, such as https://argocd.example.com. |
| API token | required | Kept in Studio's keystore. In Argo CD, Settings → Accounts → an account with the apiKey capability → Generate New (or argocd account generate-token). Read access to applications, projects, clusters and repositories is enough. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `applications` | `uid` |  | Applications, with source, destination, sync and health status |
| `application_history` | `application_uid`, `id` |  | The deployments Argo CD keeps on each application (its history list) |
| `projects` | `uid` |  | Projects |
| `clusters` | `server` |  | Clusters, with connection status and version (no credentials) |
| `repositories` | `repo` |  | Repositories, with connection status (no credentials) |

The API has no changed-since filter, so every stream is read whole on each sync. Cluster and repository credentials are never read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
