# Inlet source: Sonatype Nexus Repository

Reads the repositories, components, assets, blob stores, users and scheduled tasks of a [Sonatype Nexus Repository](https://www.sonatype.com/products/sonatype-nexus-repository) server into a warehouse, through its REST API (`/service/rest/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Sonatype's API documentation, in the shape it documents. This source has **not been run against a real Sonatype account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nexus-repository-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Sonatype Nexus Repository**, and fill in the form.

## Signing in

**Nexus address**: the address you open Nexus Repository at, with its path if it has one.

**User name** and **Password**: a Nexus user, or a user token (your name → **User Token** → **Access user token**: the name code goes in User name, the pass code in Password). The user needs read rights on the repositories; blob stores, users and tasks need admin rights.

**Test source** reads the list of repositories. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Nexus address | required | The address you open Nexus Repository at, such as https://nexus.example.com (with its path if it has one). |
| User name | required | A Nexus user, or the name code of a user token. It needs read rights on the repositories, and the admin rights for blob stores, users and tasks. |
| Password | required | Kept in Studio's keystore. The user's password, or the pass code of a user token (your name → User Token). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `repositories` | `name` |  | Repositories with their format (maven2, npm, docker...) and type (hosted, proxy, group) |
| `components` | `id` |  | Components (packages, images) of each hosted and proxy repository, with how many assets they have |
| `assets` | `id` |  | Assets (files) of each hosted and proxy repository, with size, checksums and last download |
| `blob_stores` | `name` |  | Blob stores with blob counts and space used in bytes |
| `users` | `user_id` |  | Users with their source and roles |
| `tasks` | `id` |  | Scheduled tasks with their last and next run |

The API has no changed-since filter, so every stream is read whole on each sync. Group repositories are skipped for components and assets, since they only repeat their members' content.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
