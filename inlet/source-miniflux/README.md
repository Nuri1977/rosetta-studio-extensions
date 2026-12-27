# Inlet source: Miniflux

Reads the categories, feeds and entries of a [Miniflux](https://miniflux.app) feed reader, hosted or your own, into a warehouse, through the Miniflux REST API (`<server>/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Miniflux's API documentation, in the shape it documents. This source has **not been run against a real Miniflux account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-miniflux-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Miniflux**, and fill in the form.

## Signing in

**API key**: in Miniflux, **Settings → API Keys → Create a new API key**. It is sent in the `X-Auth-Token` header and reads the feeds of the user who made it. Feed passwords are never read.

**Server** is the address of your Miniflux, with or without `/v1`.

**Test source** reads your user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Miniflux, Settings → API Keys → Create a new API key. |
| Server | required | The address of your Miniflux, such as https://reader.miniflux.app or https://rss.example.com. |
| Start date | none | The first sync reads entries changed on or after this day. Leave empty to read every entry. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `categories` | `id` |  | Your categories |
| `feeds` | `id` |  | Each feed, its category and its last check |
| `entries` | `id` | `changed_at` | Every entry, read again when it changes (read, starred) |

Categories and feeds are read whole on each sync. Entries are read 100 at a time, oldest id first; after the first sync only the entries changed since the last one are read (`changed_after`), so reading or starring an entry brings it again.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
