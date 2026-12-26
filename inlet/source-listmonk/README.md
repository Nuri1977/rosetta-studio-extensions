# Inlet source: listmonk

Reads the subscribers, lists, campaigns and templates of a [listmonk](https://listmonk.app) server into a warehouse, through listmonk's REST API (`<server>/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from listmonk's API documentation, in the shape it documents. This source has **not been run against a real listmonk account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-listmonk-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → listmonk**, and fill in the form.

## Signing in

1. **Server address**: the address of your listmonk server, such as `https://lists.example.com`.
2. **API user** and **API token**: in listmonk, **Admin → Users**, add a user of the API type with a role that can read subscribers, lists, campaigns and templates; listmonk shows its token once. They are sent as `Authorization: token <user>:<token>` (listmonk 4 or later).

**Test source** reads one list (`GET /api/lists`). The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address of your listmonk server, such as https://lists.example.com. |
| API user | required | The name of a listmonk API user: in listmonk, Admin → Users, add a user of the API type with a role that can read subscribers, lists, campaigns and templates. |
| API token | required | Kept in Studio's keystore. The token listmonk shows once when the API user is made. |
| Start date | none | Read subscribers changed on or after this day (YYYY-MM-DD). Empty for everything. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `subscribers` | `id` | `updated_at` | Attributes and list subscriptions as JSON |
| `lists` | `id` |  |  |
| `campaigns` | `id` |  | Sent, view, click and bounce counts |
| `templates` | `id` |  | Without their bodies |

Subscribers are read from the start date, then only those changed since the last one read, less an hour, with a `query` on `subscribers.updated_at`. Lists, campaigns and templates are read whole on each sync. Lists are read 100 records a page.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
