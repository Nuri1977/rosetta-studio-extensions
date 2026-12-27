# Inlet source: Appwrite

Reads the users, teams, databases, collections, storage buckets and functions of an [Appwrite](https://appwrite.io) project into a warehouse, through its server REST API. It reads the project's structure and users, not the documents in each collection. It works with Appwrite Cloud and with your own Appwrite server.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Appwrite's API documentation, in the shape it documents. This source has **not been run against a real Appwrite account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-appwrite-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Appwrite**, and fill in the form.

## Signing in

**API endpoint**: the endpoint on the project's **Settings** page, such as `https://fra.cloud.appwrite.io/v1`, or your own server's address ending in `/v1`.

**Project ID**: from the same page; it is sent in the `X-Appwrite-Project` header.

**API key**: under **Overview → Integrations → API keys**, make a key with the scopes `users.read`, `teams.read`, `databases.read`, `collections.read`, `buckets.read` and `functions.read`; it is sent in the `X-Appwrite-Key` header.

**Test source** counts the project's users. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API endpoint | required | The project's API endpoint from its Settings page, such as https://fra.cloud.appwrite.io/v1, or https://appwrite.example.com/v1 for your own server. |
| Project ID | required | The project's ID, from its Settings page. |
| API key | required | Kept in Studio's keystore. A server API key, made under Overview, Integrations, API keys, with the scopes users.read, teams.read, databases.read, collections.read, buckets.read and functions.read. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `users` | `id` |  | The project's users, with status, labels and verification |
| `teams` | `id` |  | Teams and how many members each has |
| `databases` | `id` |  | Databases |
| `collections` | `database_id`, `id` |  | The collections of each database, with their attributes and indexes |
| `buckets` | `id` |  | Storage buckets and their limits |
| `functions` | `id` |  | Functions with their runtime, schedule and live deployment |

Lists page with `limit` and `offset` queries (Appwrite 1.5 and later take them as JSON), 100 at a time. These lists have no changed-since filter here, so each stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
