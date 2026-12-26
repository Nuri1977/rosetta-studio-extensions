# Inlet source: Unleash

Reads the projects, feature flags (with their state in each environment), environments, segments and context fields of an [Unleash](https://www.getunleash.io) instance, self-hosted or hosted, into a warehouse, through its Admin API (`<address>/api/admin`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Unleash's API documentation, in the shape it documents. This source has **not been run against a real Unleash account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-unleash-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Unleash**, and fill in the form.

## Signing in

1. **Unleash address**: the address you open it at, including the instance part of the path on hosted Unleash.
2. **Admin API token**: in Unleash, **Admin settings → API access → New API token** of type Admin, or a personal access token. It is sent as the `Authorization` header.

**Test source** reads the list of projects. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Unleash address | required | The address you open Unleash at, such as https://unleash.example.com or https://us.app.unleash-hosted.com/abcd1234. |
| Admin API token | required | Kept in Studio's keystore. In Unleash, Admin settings → API access → New API token (Admin), or a personal access token from your profile. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `projects` | `id` |  |  |
| `features` | `name` |  | Feature flags of each project, with each environment's state and strategies as JSON |
| `environments` | `name` |  |  |
| `segments` | `id` |  | With their constraints as JSON |
| `context_fields` | `name` |  | Custom and built-in context fields |

The Admin API answers each list in one go and has no filter for what changed, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
