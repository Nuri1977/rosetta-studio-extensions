# Inlet source: Coolify

Reads the projects, servers, applications, databases, services and teams of a [Coolify](https://coolify.io) instance into a warehouse, through its API (`<your Coolify>/api/v1`). It works with self-hosted Coolify and Coolify Cloud.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Coolify's API documentation, in the shape it documents. This source has **not been run against a real Coolify account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-coolify-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Coolify**, and fill in the form.

## Signing in

**Coolify address**: the address you open Coolify at, such as `https://coolify.example.com` (with or without `/api/v1`).

**API token**: in Coolify, **Keys & Tokens → API tokens → Create**. Read access is enough; sensitive values such as environment variables are not read.

**Test source** reads the project list. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Coolify address | required | The address you open Coolify at, such as https://coolify.example.com or https://app.coolify.io for Coolify Cloud. |
| API token | required | Kept in Studio's keystore. In Coolify, Keys & Tokens → API tokens → Create. Read access is enough. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `uuid` |  | Projects |
| `servers` | `uuid` |  | Servers, with reachability from their settings |
| `applications` | `uuid` |  | Applications, with git source, build pack and status |
| `databases` | `uuid` |  | Databases, with type, image and public port |
| `services` | `uuid` |  | One-click services |
| `teams` | `id` |  | Teams the token can see |

Each list comes back whole in one answer, so every stream is a full refresh. Secrets, private keys and environment variables are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
