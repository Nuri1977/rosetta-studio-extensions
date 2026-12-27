# Inlet source: Clerk

Reads the users, organizations, organization memberships, invitations and allowlist of a [Clerk](https://clerk.com) application instance into a warehouse, through the Clerk Backend API (`api.clerk.com/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Clerk's API documentation, in the shape it documents. This source has **not been run against a real Clerk account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-clerk-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Clerk**, and fill in the form.

## Signing in

**Secret key**: in the Clerk Dashboard, **Configure → API keys → Secret keys**. Use the `sk_live_…` key of the production instance, or the `sk_test_…` key of a development instance. One key reads one instance.

**Test source** counts the users. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Secret key | required | Kept in Studio's keystore. In the Clerk Dashboard, Configure → API keys → Secret keys: the sk_live_… (or sk_test_…) key of the instance to read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | Users, with email addresses, phone numbers and sign-in times (metadata kept as JSON) |
| `organizations` | `id` |  | Organizations, with member counts |
| `organization_memberships` | `id` |  | Members of every organization, with their role |
| `invitations` | `id` |  | Invitations to the application |
| `allowlist_identifiers` | `id` |  | Allowlisted emails, domains and phone numbers |

The API has no changed-since filter on these lists, so every stream is read whole on each sync. Clerk's times are in milliseconds; they are written as timestamps.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
