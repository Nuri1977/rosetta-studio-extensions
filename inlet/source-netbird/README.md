# Inlet source: NetBird

Reads the peers, groups, users, setup keys, network routes, access policies and audit events of a [NetBird](https://netbird.io) account into a warehouse, through NetBird's management REST API (`/api`). It works with NetBird Cloud and with management servers that you run yourself, and it only reads.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NetBird's API documentation, in the shape it documents. This source has **not been run against a real NetBird account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-netbird-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NetBird**, and fill in the form.

## Signing in

**Management address**: `https://api.netbird.io` for NetBird Cloud, or the address of your own management server.

**Personal access token**: in the NetBird dashboard, open **Team** → **Users** (or **Service Users**), pick a user with the admin role, and make a token under **Access tokens**. It is sent as `Authorization: Token …` and kept in Studio's keystore.

**Test source** lists the account's users.

## Settings

| Field | Default | Notes |
|---|---|---|
| Management address | `https://api.netbird.io` | https://api.netbird.io for NetBird Cloud, or the address of your own NetBird management server. |
| Personal access token | required | Kept in Studio's keystore. A personal access token of a user or service user, from Team → Users or Service Users in the NetBird dashboard. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `peers` | `id` |  | Every peer (machine), with its groups and last seen time |
| `groups` | `id` |  | Groups with their peers and resources |
| `users` | `id` |  | Users and service users |
| `setup_keys` | `id` |  | Setup keys by name and state; the keys themselves come masked |
| `routes` | `id` |  | Network routes |
| `policies` | `id` |  | Access control policies with their rules |
| `audit_events` | `id` | `timestamp` | The account's audit log; rows older than the last sync are dropped |

NetBird's API has no paging or change filter, so every stream is read whole on each sync, and the audit log keeps only events newer than the last one already read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
