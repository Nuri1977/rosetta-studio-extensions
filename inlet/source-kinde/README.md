# Inlet source: Kinde

Reads the users, organizations, roles and applications of a [Kinde](https://kinde.com/) business into a warehouse, through its Management API (v1).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Kinde's API documentation, in the shape it documents. This source has **not been run against a real Kinde account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-kinde-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Kinde**, and fill in the form.

## Signing in

In Kinde, add a **machine-to-machine** application, authorize it for the **Kinde Management API** and give it the read scopes (`read:users`, `read:organizations`, `read:roles`, `read:applications`). Fill in your **Kinde domain** and the app's **Client ID** and **Client secret**. The source gets an access token from `/oauth2/token` (client credentials, audience `https://<domain>/api`).

**Test source** lists one user. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Kinde domain | required | Your Kinde domain, such as acme.kinde.com (Settings → Details). |
| Client ID | required | The Client ID of a machine-to-machine application authorized for the Kinde Management API, with the read scopes (read:users, read:organizations, read:roles, read:applications). |
| Client secret | required | Kept in Studio's keystore. The Client secret of that application. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Users, with their sign-in counts, organizations and identities |
| `organizations` | `code` |  | Organizations, keyed by their code |
| `roles` | `id` |  | Roles |
| `applications` | `id` |  | Applications, with their type |

Every stream is read whole on each sync, page by page with Kinde's `next_token`, so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
