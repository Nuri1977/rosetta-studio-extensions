# Inlet source: PandaDoc

Reads the documents, templates, forms, document folders and members of a [PandaDoc](https://www.pandadoc.com/) workspace into a warehouse, through PandaDoc's public API v1. Documents land with their status and dates; their content and recipients are not read.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from PandaDoc's API documentation, in the shape it documents. This source has **not been run against a real PandaDoc account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-pandadoc-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → PandaDoc**, and fill in the form.

## Signing in

**API key**: a production or sandbox key from **Settings → Integrations → API** in PandaDoc (an admin of a plan with API access makes it). It is sent as `Authorization: API-Key …`.

**Test source** reads the key's user and workspace. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A production or sandbox API key from Settings → Integrations → API in PandaDoc. |
| Documents from | none | The first sync reads documents changed on or after this day. Leave empty for all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `documents` | `id` | `date_modified` | Documents with status and dates, read from the last change saved |
| `templates` | `id` |  | Templates of the workspace |
| `forms` | `id` |  | Forms, with views and responses |
| `folders` | `uuid` |  | Document folders |
| `members` | `membership_id` |  | Members of the workspace and their role |

Statuses read as PandaDoc sends them, such as `document.draft`, `document.sent` and `document.completed`. Sandbox keys allow 10 calls a minute; the source waits as `Retry-After` says after a 429.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
