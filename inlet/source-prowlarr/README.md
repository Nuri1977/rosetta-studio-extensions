# Inlet source: Prowlarr

Reads the indexers, search and grab history, connected apps, download clients and tags of a [Prowlarr](https://prowlarr.com) server into a warehouse, through Prowlarr's own API (`/api/v1`). Prowlarr usually runs on your own machine or network, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Prowlarr's API documentation, in the shape it documents. This source has **not been run against a real Prowlarr account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-prowlarr-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Prowlarr**, and fill in the form.

## Signing in

**Server address**: the address you open Prowlarr at, such as `http://192.168.1.10:9696`, with the URL base if you set one (Settings → General → Host). Studio must be able to reach it.

**API key**: in Prowlarr, **Settings → General → Security → API Key**.

**Test source** reads the system status. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address you open Prowlarr at, such as http://192.168.1.10:9696 (with the URL base if you set one). |
| API key | required | Kept in Studio's keystore. In Prowlarr, Settings → General → Security → API Key. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `indexers` | `id` |  | Every indexer, with its protocol, privacy and capabilities |
| `history` | `id` | `date` | Searches, RSS reads and grabs, read newest first and only back to the last sync |
| `applications` | `id` |  | The apps Prowlarr syncs indexers to (Sonarr, Radarr and others) |
| `download_clients` | `id` |  | Download clients set up in Prowlarr |
| `tags` | `id` |  | Tags |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
