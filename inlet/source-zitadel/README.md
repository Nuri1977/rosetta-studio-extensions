# Inlet source: ZITADEL

Reads the users, organizations, projects and applications of a [ZITADEL](https://zitadel.com) instance into a warehouse, through its v2 and management APIs. It works with ZITADEL Cloud and with your own ZITADEL.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from ZITADEL's API documentation, in the shape it documents. This source has **not been run against a real ZITADEL account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-zitadel-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → ZITADEL**, and fill in the form.

## Signing in

**Instance address**: your instance's address, such as `https://acme-abc123.zitadel.cloud`, or your own domain. Studio must be able to reach it.

**Personal access token**: in the console, make a **service user**, add a **personal access token** to it, and give it a manager role: **Org Owner** (or the read-only **Org Owner Viewer**) to read one organization, or **IAM Owner** to read users and organizations across the instance. The token is sent as a Bearer token.

**Organization ID**: the organization whose projects and applications to read, sent in the `x-zitadel-orgid` header; leave it empty for the service user's own.

**Test source** reads the service user itself. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Instance address | required | The address of your ZITADEL instance, such as https://acme-abc123.zitadel.cloud or your own domain. |
| Personal access token | required | Kept in Studio's keystore. A personal access token of a service user that has the Org Owner (or Org Owner Viewer) or IAM Owner role. |
| Organization ID | none | The organization whose projects to read. Leave empty for the service user's own organization. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `user_id` |  | Users (human and machine) the token may see, with profile and email |
| `organizations` | `id` |  | Organizations the token may see |
| `projects` | `id` |  | Projects of the organization |
| `applications` | `id` |  | The applications (OIDC, API, SAML) of each project |

Every list is a search sent by POST with `offset` and `limit` in the body, 100 at a time. These searches have no changed-since filter here, so each stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
