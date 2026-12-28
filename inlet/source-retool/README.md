# Inlet source: Retool

Reads the users, permission groups, apps and folders of a [Retool](https://retool.com/) organization (Cloud or self-hosted) into a warehouse, through the Retool API (v2).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Retool's API documentation, in the shape it documents. This source has **not been run against a real Retool account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-retool-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Retool**, and fill in the form.

## Signing in

**Retool address**: your organization's address, such as `acme.retool.com`, or the host of a self-hosted Retool.

**API access token**: in Retool, **Settings → Retool API → Create new**, with the read scopes for users, groups, apps and folders. The Retool API is on the Business and Enterprise plans.

**Test source** lists one user. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Retool address | required | The address of your Retool organization, such as acme.retool.com, or the host of a self-hosted Retool. |
| API access token | required | Kept in Studio's keystore. A Retool API token: Settings → Retool API → Create new, with the read scopes for users, groups, apps and folders. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Users, with their type, admin flag and last activity |
| `groups` | `id` |  | Permission groups, with their members and access levels |
| `apps` | `id` |  | Apps, with their folder |
| `folders` | `id` |  | Folders, with their parent and type |

Every stream is read whole on each sync, page by page with Retool's `next_token`, so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
