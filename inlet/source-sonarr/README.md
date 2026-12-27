# Inlet source: Sonarr

Reads the series, episodes, download history, queue, quality profiles and tags of a [Sonarr](https://sonarr.tv) server into a warehouse, through Sonarr's own API (`/api/v3`, which Sonarr v4 also uses). Sonarr usually runs on your own machine or network, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Sonarr's API documentation, in the shape it documents. This source has **not been run against a real Sonarr account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sonarr-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Sonarr**, and fill in the form.

## Signing in

**Server address**: the address you open Sonarr at, such as `http://192.168.1.10:8989`, with the URL base if you set one (Settings → General → Host). Studio must be able to reach it.

**API key**: in Sonarr, **Settings → General → Security → API Key**.

**Test source** reads the system status. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address you open Sonarr at, such as http://192.168.1.10:8989 (with the URL base if you set one). |
| API key | required | Kept in Studio's keystore. In Sonarr, Settings → General → Security → API Key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `series` | `id` |  | Every series in the library, with status, IDs and statistics |
| `episodes` | `id` |  | Episodes of each series, read one series at a time |
| `history` | `id` | `date` | Grabs, imports and deletions, read newest first and only back to the last sync |
| `queue` | `id` |  | What is downloading now, read whole each time |
| `quality_profiles` | `id` |  | Quality profiles and their allowed qualities |
| `tags` | `id` |  | Tags |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
