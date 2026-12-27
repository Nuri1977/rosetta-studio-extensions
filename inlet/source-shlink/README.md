# Inlet source: Shlink

Reads the short URLs, their visits, the tags and the domains of a [Shlink](https://shlink.io) server into a warehouse, through its REST API v3 (`<your Shlink>/rest/v3`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Shlink's API documentation, in the shape it documents. This source has **not been run against a real Shlink account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-shlink-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Shlink**, and fill in the form.

## Signing in

1. **Shlink address**: the address of your Shlink server, such as `https://s.example.com`.
2. **API key**: made on the server with `shlink api-key:generate` (a key limited to reading, or to some domains or authors, works too). It is sent in the `X-Api-Key` header.

**Test source** counts the short URLs. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Shlink address | required | The address of your Shlink server, such as https://s.example.com. |
| API key | required | Kept in Studio's keystore. Made on the server with `shlink api-key:generate`; a read-only key is enough. |
| Start date | none | The first sync reads visits from this day on. Leave empty to read them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `short_urls` | `short_url` |  | Oldest first, with visit counts |
| `visits` |  | `date` | Read for each short URL that has visits, from the newest visit read on; visits have no ID, so rows are added, never replaced |
| `tags` | `tag` |  | Each tag with its short URL and visit counts |
| `domains` | `domain` |  |  |

Short URLs, tags and domains are read whole each time; visits only from just after the newest visit read. A short URL that is deleted keeps its rows. Visits that do not match a short URL (orphan visits) are not read.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
