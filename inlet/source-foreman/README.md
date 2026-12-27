# Inlet source: Foreman

Reads the hosts, host groups, subnets, domains, operating systems and users of a [Foreman](https://theforeman.org) server into a warehouse, through its REST API v2. Red Hat Satellite and orcharhino are built on Foreman and answer the same API. It only reads: it never builds, changes or deletes a host.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Foreman's API documentation, in the shape it documents. This source has **not been run against a real Foreman account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-foreman-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Foreman**, and fill in the form.

## Signing in

**Foreman address**: your server's address, such as `https://foreman.example.com`. Studio must be able to reach it.

**User name** and **password or token**: a user that may view hosts and settings, with its password or, better, a personal access token from **My account → Personal access tokens**. They are sent as basic sign-in, with `Accept: application/json,version=2`.

**Test source** names the signed-in user. The password or token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Foreman address | required | The address of your Foreman or Satellite server, such as https://foreman.example.com. |
| User name | required | A Foreman user that may view hosts and settings. |
| Password or token | required | Kept in Studio's keystore. The user's password, or a personal access token from My account → Personal access tokens (recommended). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `hosts` | `id` |  | Every host the user may see, with its group, status and last report time |
| `hostgroups` | `id` |  | Host groups and their parents |
| `subnets` | `id` |  | Subnets and their address ranges |
| `domains` | `id` |  | DNS domains |
| `operatingsystems` | `id` |  | Operating systems |
| `users` | `id` |  | Foreman users (admins see all; others see themselves) |

Every stream is read whole on each sync. Foreman writes times as UTC text, such as 2026-12-20 10:00:00 UTC.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
