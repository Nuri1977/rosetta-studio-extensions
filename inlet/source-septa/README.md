# Inlet source: SEPTA

Reads [SEPTA](https://www3.septa.org/developer/)'s real-time API for Philadelphia into a warehouse: where each Regional Rail train is and how late, the live positions of buses and trolleys, the next trains from the stations you choose, and the current alerts, advisories and detours of every route.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SEPTA's API documentation, in the shape it documents. This source has **not been run against a real SEPTA account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-septa-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SEPTA**, and fill in the form.

## Signing in

Nothing: SEPTA's real-time API is open and needs no key.

**Test source** reads the Regional Rail trains running now.

## Settings

| Field | Default | Notes |
|---|---|---|
| Stations | `Suburban Station` | Regional Rail station names, separated by commas, such as Suburban Station, 30th Street Station, to read the next departures of. Empty leaves arrivals out. |
| Trains per station | `10` | How many next trains to read for each station and direction. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `trains` | `train_number` |  | One row per Regional Rail train running: line, destination, current and next stop, minutes late, location, cars and track |
| `vehicles` | `route`, `vehicle_id` |  | One row per bus or trolley running: route, trip, direction, destination, location, minutes late, next stop and seats |
| `departures` | `station`, `train_id`, `scheduled_time` |  | One row per next train from a chosen station: direction, line, destination, status, scheduled and departure times and track |
| `alerts` | `route_id` |  | One row per route: current message, advisory, detour and when it was last updated |

Every stream is a live view, read again at each sync. Departure times are Philadelphia local time as SEPTA gives them, kept with a UTC mark, so read them as local times.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
