# Inlet source: TrackJS

Reads the JavaScript errors captured by a [TrackJS](https://trackjs.com) account into a warehouse, through the TrackJS Errors API, with error counts grouped by message and by page. It only reads: it never stars, ignores or deletes an error.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from TrackJS's API documentation, in the shape it documents. This source has **not been run against a real TrackJS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-trackjs-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → TrackJS**, and fill in the form.

## Signing in

**Customer ID**: your account token, from **Settings → API**. **API key**: from the same page. The key is sent in the `Authorization` header, as the API asks.

**Test source** reads one error. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Customer ID | required | Your account token (customer ID), from Settings → API in TrackJS, such as 1a2b3c4d. |
| API key | required | Kept in Studio's keystore. An API key from Settings → API in TrackJS. |
| Application | none | The key of one application to read. Leave empty for every application. |
| Start date | none | Read errors from this date on in the first sync, such as 2026-12-01. Leave empty for as far back as TrackJS keeps them. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `errors` | `id` | `timestamp` | Every error from the start date on, with page, file, browser and user |
| `error_messages` | `key` |  | Error counts grouped by message, over TrackJS's default window |
| `error_urls` | `key` |  | Error counts grouped by page address, over TrackJS's default window |

Errors are read from the newest error seen, oldest first, with the `startDate` filter. The two grouped streams are read whole on each sync and replace what was there before.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
