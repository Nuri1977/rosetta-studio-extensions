# Inlet source: WP Engine

Reads the accounts, sites, installs (each site's production, staging and development environments), account users and domains of a [WP Engine](https://wpengine.com) customer into a warehouse, through the WP Engine Customer API (`api.wpengineapi.com/v1`). It reads the hosting setup, not the WordPress content; use the WordPress source for that.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from WP Engine's API documentation, in the shape it documents. This source has **not been run against a real WP Engine account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-wp-engine-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → WP Engine**, and fill in the form.

## Signing in

**API username** and **API password**: in the WP Engine User Portal, **API Access** (an account owner turns it on first), then **Generate credentials**. The password is shown once.

**Test source** reads the signed-in user. The password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API username | required | In the WP Engine User Portal, API Access (after it is turned on for the account): Generate credentials, the API username (a user ID). |
| API password | required | Kept in Studio's keystore. The API password generated with it (shown once). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `accounts` | `id` |  | Accounts the credentials can see |
| `sites` | `id` |  | Sites, with group, tags and their installs |
| `installs` | `id` |  | Installs (environments), with PHP version, status and primary domain |
| `account_users` | `account_id`, `user_id` |  | Users of every account, with roles and MFA |
| `domains` | `id` |  | Domains of every install, with redirects |

The API has no changed-since filter, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
