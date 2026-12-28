# Inlet source: Logto

Reads the users, roles, applications and organizations of a [Logto](https://logto.io/) tenant (Cloud or self-hosted) into a warehouse, through its Management API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Logto's API documentation, in the shape it documents. This source has **not been run against a real Logto account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-logto-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Logto**, and fill in the form.

## Signing in

Make a **machine-to-machine** app in the Logto Console and give it a role with the **Logto Management API** permission (`all`). Fill in the tenant's **Logto endpoint** and the app's **App ID** and **App secret**. The source gets an access token from `/oidc/token` (client credentials, scope `all`) for the API resource: `https://<tenant>.logto.app/api` on Logto Cloud, `https://default.logto.app/api` on a self-hosted Logto, or what you put in **API resource**.

The Management API can change the tenant too; this source only reads. **Test source** lists one user. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Logto endpoint | required | The address of the tenant, such as https://abc123.logto.app, or of a self-hosted Logto. |
| App ID | required | The App ID of a machine-to-machine app that has a role with the Logto Management API permission (all). |
| App secret | required | Kept in Studio's keystore. The App secret of that machine-to-machine app. |
| API resource | none | Leave empty: https://<tenant>.logto.app/api on Logto Cloud, https://default.logto.app/api on a self-hosted Logto. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Users, with their profile, identities and last sign-in |
| `roles` | `id` |  | Roles, with their type and user count |
| `applications` | `id` |  | Applications, with their type and redirect addresses |
| `organizations` | `id` |  | Organizations |

Every stream is read whole on each sync (page and page_size; a short page ends it), so pick full refresh with overwrite. App secrets are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
