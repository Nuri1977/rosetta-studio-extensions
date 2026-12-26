# Inlet source: FreeScout

Reads the conversations, customers, mailboxes, users and tags of a [FreeScout](https://freescout.net) help desk into a warehouse, through the API of FreeScout's **API & Webhooks** module (`<your FreeScout>/api`). Message threads are not read, only each conversation's details.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from FreeScout's API documentation, in the shape it documents. This source has **not been run against a real FreeScout account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-freescout-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → FreeScout**, and fill in the form.

## Signing in

1. **FreeScout address**: the address you open FreeScout at, such as `https://help.example.com`.
2. **API key**: FreeScout's API comes with its **API & Webhooks** module. Install and switch it on, then **Manage → API & Webhooks** and copy the API key. It is sent as the `X-FreeScout-API-Key` header.

**Test source** counts the mailboxes. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| FreeScout address | required | The address of your FreeScout, such as https://help.example.com. |
| API key | required | Kept in Studio's keystore. In FreeScout, Manage → API & Webhooks (the API & Webhooks module must be installed) → API key. |
| Start date | none | The first sync reads conversations and customers changed on or after this day. Leave empty to read them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `mailboxes` | `id` |  | Every mailbox |
| `users` | `id` |  | Help desk users |
| `tags` | `id` |  | Tags with how many conversations use each |
| `customers` | `id` | `updated_at` | Customers changed since the last sync (`updatedSince`), with emails, phones and address as JSON |
| `conversations` | `id` | `updated_at` | Conversations changed since the last sync, with the assignee and customer IDs as columns |

Customers and conversations are read with `updatedSince` and sorted by `updatedAt`, so a later sync reads only what changed. Mailboxes, users and tags are read whole each time. Deleted conversations are not seen.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
