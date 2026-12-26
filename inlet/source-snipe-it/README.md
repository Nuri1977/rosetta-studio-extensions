# Inlet source: Snipe-IT

Reads the assets (hardware), licenses, users, locations and asset models of a [Snipe-IT](https://snipeitapp.com) server, self-hosted or hosted, into a warehouse, through Snipe-IT's REST API (`<server>/api/v1`).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Snipe-IT's API documentation, in the shape it documents. This source has **not been run against a real Snipe-IT account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-snipe-it-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Snipe-IT**, and fill in the form.

## Signing in

1. **Server address**: the address of your Snipe-IT server, such as `https://assets.example.com`.
2. **API key**: in Snipe-IT, your user menu → **Manage API keys**, create a personal access token. It is sent as a bearer token and reads what your user can see.

**Test source** reads your user (`GET /api/v1/users/me`). The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address of your Snipe-IT server, such as https://assets.example.com (a hosted Snipe-IT too). |
| API key | required | Kept in Studio's keystore. A Snipe-IT personal access token: in Snipe-IT, your user menu → Manage API keys, create a token. It reads what your user can see. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `hardware` | `id` |  | Model, status, category, manufacturer, location and company names taken out; who holds it and custom fields as JSON |
| `licenses` | `id` |  |  |
| `users` | `id` |  |  |
| `locations` | `id` |  |  |
| `models` | `id` |  | Asset models |

The API has no filter for what changed, so every stream is read whole on each sync, 500 records a page by offset; the warehouse keeps one row a record. Dates are kept as the server writes them (`YYYY-MM-DD HH:MM:SS` in the server's time zone), as text.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
