# Inlet source: Portainer

Reads the environments, Docker containers, stacks, environment groups, users and teams of a [Portainer](https://www.portainer.io) server into a warehouse, through its API (`/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Portainer's API documentation, in the shape it documents. This source has **not been run against a real Portainer account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-portainer-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Portainer**, and fill in the form.

## Signing in

**Portainer address**: the address you open Portainer at, with its port if it has one.

**Access token**: in Portainer, your user name (top right) → **My account** → **Access tokens** → **Add access token**. Portainer lists only what that user may see, so an administrator's token reads every environment, user and team.

**Test source** reads one environment. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Portainer address | required | The address you open Portainer at, such as https://portainer.example.com:9443. |
| Access token | required | Kept in Studio's keystore. In Portainer, your user name (top right) → My account → Access tokens → Add access token. An administrator token lists every environment, user and team. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `environments` | `id` |  | Environments (endpoints), with the counts from their latest snapshot |
| `containers` | `environment_id`, `id` |  | Containers of each Docker environment that is up, running or stopped |
| `stacks` | `id` |  | Stacks |
| `environment_groups` | `id` |  | Environment groups |
| `users` | `id` |  | Users (role 1 is administrator) |
| `teams` | `id` |  | Teams |

The API has no changed-since filter, so every stream is read whole on each sync. Containers are read only from Docker environments (types 1 and 2) that are up; Kubernetes and Edge environments are listed but their contents are not read yet.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
