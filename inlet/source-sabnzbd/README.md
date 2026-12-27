# Inlet source: SABnzbd

Reads the download history, queue, server statistics and warnings of a [SABnzbd](https://sabnzbd.org) server into a warehouse, through SABnzbd's own API (`/api?mode=…`). SABnzbd usually runs on your own machine or network, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SABnzbd's API documentation, in the shape it documents. This source has **not been run against a real SABnzbd account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-sabnzbd-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SABnzbd**, and fill in the form.

## Signing in

**Server address**: the address you open SABnzbd at, such as `http://192.168.1.10:8080`. Studio must be able to reach it.

**API key**: in SABnzbd, **Config → General → Security → API Key**. The NZB key is not enough, since it can only add downloads.

**Test source** reads the queue. The key is sent as the `apikey` query parameter, as SABnzbd asks, and kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| Server address | required | The address you open SABnzbd at, such as http://192.168.1.10:8080 (with /sabnzbd if your setup adds it). |
| API key | required | Kept in Studio's keystore. In SABnzbd, Config → General → Security → API Key (not the NZB key). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `history` | `nzo_id` | `completed` | Finished and failed downloads, read newest first and only back to the last sync |
| `queue` | `nzo_id` |  | What is waiting or downloading now, read whole each time (a password is stored only as whether one is set) |
| `server_stats` | `server` |  | Bytes downloaded in total, this month, week and day, overall and per news server |
| `warnings` | `time`, `text` |  | Warnings and errors SABnzbd is showing now |

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
