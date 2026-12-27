# Inlet source: HaloPSA

Reads the tickets, clients, users, agents and assets of a [HaloPSA](https://halopsa.com) instance into a warehouse, through the HaloPSA REST API. It only reads: it never logs time on, changes or closes a ticket.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from HaloPSA's API documentation, in the shape it documents. This source has **not been run against a real HaloPSA account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-halopsa-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → HaloPSA**, and fill in the form.

## Signing in

Make an API application under **Configuration → Integrations → HaloPSA API → View Applications**, with the **Client ID and Secret (Services)** sign-in method, and give it read permissions. **Instance address**: such as `https://mycompany.halopsa.com`. **Client ID** and **Client secret**: from that application. **Tenant**: only for a hosted instance that shows one. The source gets a token from the instance's `/auth/token` and sends it as a bearer token.

**Test source** reads the application's own agent. The secret is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Instance address | required | The address of your HaloPSA instance, such as https://mycompany.halopsa.com. |
| Client ID | required | From an API application under Configuration → Integrations → HaloPSA API → View Applications, with the Client ID and Secret (Services) sign-in method. |
| Client secret | required | Kept in Studio's keystore. The secret of that application. |
| Tenant | none | Only for a hosted instance that shows a tenant name on the HaloPSA API page; leave empty otherwise. |
| Scope | `all` | The permissions to ask for. all works for most applications; a read-only application can use read:tickets read:customers read:assets. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `tickets` | `id` |  | Every ticket, with its client, site, user, agent, team and SLA dates |
| `clients` | `id` |  | Every client (customer) |
| `users` | `id` |  | Every end user, with their client and site |
| `agents` | `id` |  | Every agent, enabled and disabled |
| `assets` | `id` |  | Every asset (device), with its type, client and site |

Every stream is read whole on each sync, 100 records a page with HaloPSA's `pageinate` paging (the API spells it that way), until `record_count` is reached.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
