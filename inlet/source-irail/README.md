# Inlet source: iRail

Reads Belgian railway (SNCB/NMBS) data from the community [iRail](https://docs.irail.be/) API into a warehouse: every station with its place, the current disturbances and planned works, and the departure boards of the stations you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from iRail's API documentation, in the shape it documents. This source has **not been run against a real iRail account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-irail-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → iRail**, and fill in the form.

## Signing in

Nothing: the API is open and needs no key. Requests name this source in their user agent, as iRail asks.

**Test source** asks for the stations.

## Settings

| Field | Default | Notes |
|---|---|---|
| Stations | `BE.NMBS.008892007` | Station ids, separated by commas, such as BE.NMBS.008892007 (Ghent-Sint-Pieters), to read the departure boards of. The stations stream has every id. Empty leaves departures out. |
| Language | `en` | The language of station names and disturbance texts. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `stations` | `id` |  | One row per station: id, name in your language and its own, longitude, latitude and link |
| `disturbances` | `id` |  | One row per current disturbance or planned work: title, text, type, link and time |
| `departures` | `station_id`, `vehicle`, `time` |  | One row per train on a chosen station's board: train, planned time, delay, destination, platform and whether it changed, cancelled, left, extra and occupancy |

departures is the board as it stands at each sync and replaces the last one; sync often to keep a longer record. iRail is a community service, not run by the railway.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
