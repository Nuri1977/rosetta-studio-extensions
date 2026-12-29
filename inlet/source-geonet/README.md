# Inlet source: GeoNet

Reads the [GeoNet API](https://api.geonet.org.nz/) of Earth Sciences New Zealand into a warehouse: the latest earthquakes, the volcanic alert level of each volcano, felt intensity reports and GeoNet's news feed.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from GeoNet's API documentation, in the shape it documents. This source has **not been run against a real GeoNet account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-geonet-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → GeoNet**, and fill in the form.

## Signing in

Nothing: the API is open and needs no key. GeoNet data is published under CC BY 3.0 NZ; say where it came from when you use it.

**Test source** reads the volcanic alert levels.

## Settings

| Field | Default | Notes |
|---|---|---|
| Smallest intensity | `-1` | The smallest Modified Mercalli intensity of the quakes to read, from -1 (every quake) to 8. The API gives the latest 100 quakes at or above it. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `quakes` | `public_id` |  | One row per quake among the latest 100 at or above the smallest intensity: time, depth, magnitude, intensity, locality, quality and location |
| `volcano_alert_levels` | `volcano_id` |  | One row per volcano: alert level, aviation colour code, activity, hazards and location |
| `felt_reports` | `longitude`, `latitude` |  | One row per place with felt reports: intensity and number of reports |
| `news` | `link` |  | One row per news item: title, time and link |

The API gives only the latest quakes, so a sync keeps those and an older quake drops out when it is no longer among them.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
