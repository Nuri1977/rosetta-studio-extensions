# Inlet source: Respond.io

Reads the contacts, users, channels and contact fields of a [respond.io](https://respond.io/) workspace into a warehouse, through its Developer API v2.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from respond.io's API documentation, in the shape it documents. This source has **not been run against a real respond.io account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-respond-io-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Respond.io**, and fill in the form.

## Signing in

**API access token**: in respond.io, open **Settings**, then **Integrations**, then **Developer API**, and make an access token. It is sent as a Bearer token.

**Test source** reads one channel. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API access token | required | Kept in Studio's keystore. An API access token of the workspace (Settings, Integrations, Developer API). Sent as a Bearer token. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `contacts` | `id` |  | Contacts with phone, email, status, lifecycle, assignee, tags and custom fields |
| `users` | `id` |  | Workspace users with role and team |
| `channels` | `id` |  | Connected channels (WhatsApp, website chat and so on) |
| `custom_fields` | `id` |  | Contact fields with their type and allowed values |

Every stream is read whole each sync. Messages and conversations are not read: the API lists them per contact only.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
