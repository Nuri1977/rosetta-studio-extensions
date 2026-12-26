# Inlet source: Transistor

Reads the podcasts (shows) and episodes of a [Transistor](https://transistor.fm) account, the subscribers of its private podcasts and each show's daily downloads into a warehouse, through the Transistor API (`https://api.transistor.fm/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Transistor's API documentation, in the shape it documents. This source has **not been run against a real Transistor account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-transistor-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Transistor**, and fill in the form.

## Signing in

1. **API key**: in Transistor, **Your Account → API Access**. It is sent in the `x-api-key` header.

**Test source** reads your own Transistor user. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. In Transistor, Your Account → API Access → API key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `shows` | `id` |  | Shows (podcasts) of the account |
| `episodes` | `id` |  | Episodes across all shows, 50 a page, with status and publish time |
| `subscribers` | `id` |  | Subscribers of each private show |
| `show_downloads` | `show_id`, `date` |  | Downloads of each show per day, for the window the API gives by default (the last 14 days) |

Answers are in the JSON:API shape; fields are read from `attributes`. The API has no filter for what changed, so every stream is read whole on each sync. `show_downloads` dates are kept as the API writes them (day-month-year text) and keep earlier days in the warehouse as new ones come.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
