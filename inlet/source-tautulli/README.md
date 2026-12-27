# Inlet source: Tautulli

Reads the watch history, users, libraries and recently added items that [Tautulli](https://tautulli.com) keeps for a Plex Media Server into a warehouse, through Tautulli's API (`/api/v2`). Tautulli usually runs on your own machine or network, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Tautulli's API documentation, in the shape it documents. This source has **not been run against a real Tautulli account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tautulli-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Tautulli**, and fill in the form.

## Signing in

**Server address**: the address you open Tautulli at, such as `http://192.168.1.10:8181`, with the HTTP root if you set one. Studio must be able to reach it.

**API key**: in Tautulli, **Settings → Web Interface → API**; turn on the API if it is off, then show and copy the key. Tautulli takes the key in the address of each request, so prefer an `https://` address when Tautulli is not on your own network.

**Test source** reads Tautulli's version. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address you open Tautulli at, such as http://192.168.1.10:8181 (with the HTTP root if you set one). |
| API key | required | Kept in Studio's keystore. In Tautulli, Settings → Web Interface → API (turn on the API and show the key). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `history` | `id` | `date` | Every play, with user, player, title and how it was streamed; later syncs ask from the day before the last play read |
| `users` | `user_id` |  | Plex users Tautulli knows of, with their settings (the Plex token is not kept) |
| `libraries` | `section_id` |  | Plex libraries and their item counts |
| `recently_added` | `rating_key` |  | The last 100 items added to Plex |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
