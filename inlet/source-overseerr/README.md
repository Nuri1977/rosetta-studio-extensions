# Inlet source: Overseerr

Reads the media requests, users, media and issues of an [Overseerr](https://overseerr.dev) server into a warehouse, through its API (`/api/v1`). Jellyseerr, a fork of Overseerr, uses the same API and should work too. The server usually runs on your own machine or network, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Overseerr's API documentation, in the shape it documents. This source has **not been run against a real Overseerr account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-overseerr-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Overseerr**, and fill in the form.

## Signing in

**Server address**: the address you open Overseerr at, such as `http://192.168.1.10:5055`. Studio must be able to reach it.

**API key**: in Overseerr, **Settings → General → API Key**.

**Test source** reads the user the key belongs to. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address you open Overseerr (or Jellyseerr) at, such as http://192.168.1.10:5055. |
| API key | required | Kept in Studio's keystore. In Overseerr, Settings → General → API Key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `requests` | `id` |  | Movie and TV requests, with status codes, the media and who asked |
| `users` | `id` |  | Users, their permissions and request counts |
| `media` | `id` |  | Media Overseerr knows of, with status and when it became available |
| `issues` | `id` |  | Issues reported on media, with comments |

Status and type columns keep Overseerr's numbers (a request's `status`: 1 pending, 2 approved, 3 declined; a media `status`: 1 unknown to 5 available), as its API gives them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
