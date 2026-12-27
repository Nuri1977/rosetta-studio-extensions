# Inlet source: linkding

Reads the bookmarks, archived bookmarks and tags of a [linkding](https://linkding.link) bookmark server into a warehouse, through its REST API (`<server>/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from linkding's API documentation, in the shape it documents. This source has **not been run against a real linkding account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-linkding-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → linkding**, and fill in the form.

## Signing in

**REST API token**: in linkding, **Settings → Integrations → REST API**. It is sent as `Authorization: Token <token>` and reads the bookmarks of the user it belongs to.

**Server** is the address of your linkding, with or without `/api`.

**Test source** reads your tags. The token is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| REST API token | required | Kept in Studio's keystore. In linkding, Settings → Integrations → REST API. |
| Server | required | The address of your linkding, such as https://links.example.com. |
| Start date | none | The first sync reads bookmarks changed on or after this day. Leave empty to read them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `bookmarks` | `id` | `date_modified` | Bookmarks that are not archived, with their tags |
| `archived_bookmarks` | `id` | `date_modified` | Archived bookmarks |
| `tags` | `id` |  | Every tag |

Pages of 100 follow the `next` link. After the first sync only bookmarks changed since the last one are read (`modified_since`). A bookmark that moves into or out of the archive shows in the stream it moved to; it stays in the other one too until a full refresh.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
