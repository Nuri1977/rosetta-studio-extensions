# Inlet source: Metabase

Reads the contents of a [Metabase](https://www.metabase.com), self-hosted or Metabase Cloud, into a warehouse: its questions, models and metrics (cards) with their queries, dashboards, collections, connected databases and their tables, and its users, through the Metabase REST API (`<server>/api`). Useful for an inventory of what Metabase holds and how much it is used. It reads the definitions, never query results or database passwords.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Metabase's API documentation, in the shape it documents. This source has **not been run against a real Metabase account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-metabase-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Metabase**, and fill in the form.

## Signing in

**API key**: in Metabase 49 or later, **Admin settings → Settings → Authentication → API keys → Create API key**, and give it a group that can see what you want read (Administrators for the users stream). It is sent in the `x-api-key` header.

**Server** is the address of your Metabase, with or without `/api`.

**Test source** reads the key's user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Metabase, Admin settings → Settings → Authentication → API keys → Create API key (Metabase 49 or later). |
| Server | required | The address of your Metabase, such as https://metabase.example.com or https://example.metabaseapp.com. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `cards` | `id` |  | Questions, models and metrics, with their query as JSON |
| `dashboards` | `id` |  | Dashboards |
| `collections` | `id` |  | Collections (the root collection is left out) |
| `databases` | `id` |  | Connected databases, without their connection details |
| `tables` | `id` |  | Tables Metabase knows about |
| `users` | `id` |  | Users (needs an admin key) |

Every stream is read whole on each sync. Archived cards and dashboards are included, with `archived` true.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
