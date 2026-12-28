# Inlet source: Ably

Reads the hourly and daily usage statistics (messages, connections, channels, API requests) and the active channels of an [Ably](https://ably.com/) app into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Ably's API documentation, in the shape it documents. This source has **not been run against a real Ably account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ably-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Ably**, and fill in the form.

## Signing in

**API key**: in the Ably dashboard, open the app, then **API Keys**, and copy a key with the statistics and channel metadata capabilities. Paste the whole `appId.keyId:secret` text; it is sent as Basic auth.

**Test source** reads one day of statistics. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key of the app (app dashboard, API Keys), the whole appId.keyId:secret text, with the statistics capability. Sent as Basic auth. |
| Start date | none | Read statistics from this time on (ISO, like 2025-01-01T00:00:00Z). Empty reads the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `stats_hourly` | `interval_id` |  | Usage per hour; the main counts as columns and every figure in entries |
| `stats_daily` | `interval_id` |  | Usage per day, the same way |
| `channels` | `channel_id` |  | Active channels with their connections, publishers and subscribers |

The statistics are read from the start date (or the last 30 days) each sync, so the hour still in progress is filled in later. `channels` lists the channels active at the time of the sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
