# Inlet source: Keycloak

Reads the users, groups, clients and realm roles of a [Keycloak](https://www.keycloak.org) realm into a warehouse, through Keycloak's Admin REST API (`/admin/realms/<realm>`). Keycloak runs on your own servers, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Keycloak's API documentation, in the shape it documents. This source has **not been run against a real Keycloak account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-keycloak-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Keycloak**, and fill in the form.

## Signing in

**Keycloak address**: your server's address, such as `https://auth.example.com`; add `/auth` for an old server (before version 17) that still uses it. Studio must be able to reach it.

**Realm**: the realm to read.

**Client ID** and **Client secret**: make a client with **Client authentication** and **Service accounts roles** on, then under **Service accounts roles** give it the `realm-management` roles `view-users`, `view-clients` and `view-realm`. Studio signs in with the client credentials grant. If the client lives in another realm (such as `master`), name it in **Client realm**.

**Test source** counts the realm's users. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Keycloak address | required | The address of your Keycloak server, such as https://auth.example.com (add /auth for old servers that still use it). |
| Realm | required | The realm to read, such as acme. |
| Client ID | required | A confidential client with service accounts on, whose service account has the realm-management roles view-users, view-clients and view-realm. |
| Client secret | required | Kept in Studio's keystore. That client's secret, from its Credentials tab. |
| Client realm | none | The realm the client lives in, when it is not the realm you read (such as master). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Every user in the realm, with attributes and required actions |
| `groups` | `id` |  | Top-level groups, with their subgroups kept whole |
| `clients` | `id` |  | Clients (applications) in the realm |
| `roles` | `id` |  | Realm roles |

Keycloak pages with `first` and `max`, 100 at a time. It has no changed-since filter for these lists, so each stream is read whole on each sync. Users from a user federation (LDAP) appear as Keycloak has them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
