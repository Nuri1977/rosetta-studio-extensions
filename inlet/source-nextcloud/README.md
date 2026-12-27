# Inlet source: Nextcloud

Reads the users, groups, shares and user statuses of a [Nextcloud](https://nextcloud.com) server into a warehouse, through its OCS API (`/ocs/v2.php`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Nextcloud's API documentation, in the shape it documents. This source has **not been run against a real Nextcloud account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nextcloud-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Nextcloud**, and fill in the form.

## Signing in

**Nextcloud address**: the address you open Nextcloud at (`https://cloud.example.com`).

**User name** and **App password**: in Nextcloud, **Personal settings** → **Security** → **Devices & sessions** → **Create new app password**. An admin sees every user and group; a group admin sees only their groups.

**Test source** reads the signed-in user. The app password is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Nextcloud address | required | The address you open Nextcloud at, such as https://cloud.example.com. |
| User name | required | The login name of a Nextcloud admin (or a group admin, who sees only their groups). |
| App password | required | Kept in Studio's keystore. In Nextcloud, Personal settings → Security → Devices & sessions → Create new app password. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Users with their groups, last login and storage quota (bytes) |
| `groups` | `id` |  | Groups with their user counts |
| `shares` | `id` |  | Shares the signed-in user made, and reshares of their files |
| `user_statuses` | `user_id` |  | Users' current status (online, away, do not disturb) and status message |

The OCS API has no changed-since filter, so every stream is read whole on each sync. The activity stream is not read yet.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
