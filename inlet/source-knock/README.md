# Inlet source: Knock

Reads the users, tenants and messages of one [Knock](https://knock.app/) environment into a warehouse, through its REST API (v1).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Knock's API documentation, in the shape it documents. This source has **not been run against a real Knock account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-knock-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Knock**, and fill in the form.

## Signing in

**Secret API key**: in Knock, **Developers → API keys**, the secret key (`sk_…`) of the environment to read. Development and production have their own keys. The key can also send notifications; this source only reads.

**Test source** lists one user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Secret API key | required | Kept in Studio's keystore. The secret key of one Knock environment (sk_…): Developers → API keys. Each environment (development, production) has its own. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Users (recipients), with their contact details |
| `tenants` | `id` |  | Tenants, with their settings and properties |
| `messages` | `id` |  | Messages sent on each channel, with their status, workflow and when they were seen, read or clicked |

Every stream is read whole on each sync, page by page with Knock's cursor, so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
