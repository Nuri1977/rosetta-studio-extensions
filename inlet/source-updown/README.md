# Inlet source: Updown.io

Reads the uptime checks, their downtimes, alert recipients and status pages of an [Updown.io](https://updown.io) account into a warehouse, through its REST API (`https://updown.io/api`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Updown.io's API documentation, in the shape it documents. This source has **not been run against a real Updown.io account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-updown-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Updown.io**, and fill in the form.

## Signing in

1. **API key**: in Updown.io, **Settings → API**; the read-only key is enough. It is sent in the `X-API-KEY` header.

**Test source** reads the list of checks. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Updown.io, Settings → API. The read-only key is enough. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `checks` | `token` |  | Every check, with its last status, uptime and SSL certificate state |
| `downtimes` | `id` |  | Downtimes of each check, newest first, 100 a page |
| `recipients` | `id` |  | Alert recipients (email, SMS, webhooks, chat) |
| `status_pages` | `token` |  | Public and private status pages, with their checks as JSON |

The API has no filter for what changed, so every stream is read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
