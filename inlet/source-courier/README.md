# Inlet source: Courier

Reads the messages, notification templates, lists, brands and audiences of a [Courier](https://www.courier.com/) workspace into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Courier's API documentation, in the shape it documents. This source has **not been run against a real Courier account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-courier-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Courier**, and fill in the form.

## Signing in

**API key**: in Courier, **Settings → API Keys**, the production or test auth token. The key can also send messages; this source only reads.

**Test source** lists the lists. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A Courier auth token: Settings → API Keys (the production or test key of the workspace). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `messages` | `id` |  | Messages, with their status and when they were enqueued, sent, delivered, opened and clicked |
| `notifications` | `id` |  | Notification templates |
| `lists` | `id` |  | Lists |
| `brands` | `id` |  | Brands, with when they were published |
| `audiences` | `id` |  | Audiences, with their filter |

Every stream is read whole on each sync, page by page with Courier's cursor, so pick full refresh with overwrite.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
