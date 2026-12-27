# Inlet source: SpinupWP

Reads the servers, WordPress sites and events of a [SpinupWP](https://spinupwp.com/) account into a warehouse, through its REST API (v1).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SpinupWP's API documentation, in the shape it documents. This source has **not been run against a real SpinupWP account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-spinupwp-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SpinupWP**, and fill in the form.

## Signing in

**API token**: in SpinupWP, **Account Settings → API Tokens → New token** (a team token works too, and may be limited to some servers or sites). Read-only access is enough; it is sent as a bearer token.

**Test source** counts the servers. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. A SpinupWP API token: Account Settings → API Tokens → New token (or a team token under the team settings). A read-only token is enough. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `servers` | `id` |  | Servers, with their provider, size and disk use |
| `sites` | `id` |  | Sites, with their PHP version, cache, backups and pending WordPress updates |
| `events` | `id` |  | Events, such as deploys, with their status and output |

Every stream is read whole on each sync (the API has no change filter), so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
