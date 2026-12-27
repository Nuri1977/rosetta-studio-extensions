# Inlet source: Frigate

Reads the cameras, tracked object events, review items and exports of a [Frigate](https://frigate.video) NVR into a warehouse, through its HTTP API (`/api`). It reads the records, not the video, clips or snapshots. Frigate runs on your own hardware, so the address is yours to give.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Frigate's API documentation, in the shape it documents. This source has **not been run against a real Frigate account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-frigate-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Frigate**, and fill in the form.

## Signing in

**Frigate address**: the address of Frigate. Port `5000` is Frigate's internal port with no sign-in, meant for trusted networks; port `8971` asks for a sign-in.

**Bearer token**: only on the port with sign-in, a token Frigate gave after signing in; it is sent as a bearer token and kept in Studio's keystore.

**Test source** reads Frigate's stats.

## Settings

| Field | Default | Notes |
|---|---|---|
| Frigate address | required | The address of Frigate, such as http://192.168.1.20:5000 (the port without sign-in) or https://frigate.example.com:8971. |
| Bearer token | none | Kept in Studio's keystore. Only for the port with sign-in (8971): a token Frigate gave after signing in. Leave empty on port 5000. |
| Start date | none | How far back to read events and review items on the first sync, such as 2026-12-01. Leave empty for the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `cameras` | `name` |  | Every camera in Frigate's config, with its detect, record and zone settings (camera addresses are left out) |
| `events` | `id` | `start_time` | Tracked objects, one row per event, by start time |
| `review_items` | `id` | `start_time` | Review items (alerts and detections), Frigate 0.14 or later |
| `exports` | `id` |  | Saved exports |

`events` and `review_items` are read a day at a time, from the start date or the last 30 days on the first sync, and from a day before the last one read after that, so events still in progress are read again when they end.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
