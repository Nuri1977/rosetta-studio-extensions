# Inlet source: JumpCloud

Reads the users, devices, user groups, device groups and SSO applications of a [JumpCloud](https://jumpcloud.com) organization into a warehouse, through its API (`console.jumpcloud.com/api` and `/api/v2`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from JumpCloud's API documentation, in the shape it documents. This source has **not been run against a real JumpCloud account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-jumpcloud-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → JumpCloud**, and fill in the form.

## Signing in

**API key**: in the JumpCloud admin console, open your account menu → **My API Key**, or use a service account's key. Read access is enough.

**Organization ID**: only for multi-tenant admins, the organization to read (sent as `x-org-id`).

**JumpCloud address**: `https://console.jumpcloud.com`, or `https://console.eu.jumpcloud.com` for the EU region.

**Test source** reads one user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In the JumpCloud admin console, your account menu → My API Key (or a service account key). |
| Organization ID | none | Only for multi-tenant (MTP) admins: the organization to read. Leave empty otherwise. |
| JumpCloud address | `https://console.jumpcloud.com` | https://console.jumpcloud.com, or https://console.eu.jumpcloud.com for the EU region. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Users, with state, MFA and directory fields |
| `devices` | `id` |  | Devices (systems), with OS, agent and last contact |
| `user_groups` | `id` |  | User groups |
| `device_groups` | `id` |  | Device groups |
| `applications` | `id` |  | SSO applications |

The API has no changed-since filter on these lists, so every stream is a full refresh. Passwords, SSH keys and device secrets are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
