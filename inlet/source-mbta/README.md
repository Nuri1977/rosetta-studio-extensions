# Inlet source: MBTA

Reads open transit data of the [MBTA](https://www.mbta.com/developers/v3-api), Boston's public transit agency, into a warehouse: the routes of the kinds you pick (subway, light rail, commuter rail, bus, ferry) with names, colours and directions; their stops, stations and platforms with position, accessibility and parent station; and the service alerts in effect, with effect, cause, severity and what they affect.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from the MBTA's API documentation, in the shape it documents. This source has **not been run against a real the MBTA account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-mbta-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → MBTA**, and fill in the form.

## Signing in

An API key is optional. Without one, the MBTA lets you make a limited number of calls a minute; for more, request a key on the V3 API portal (api-v3.mbta.com) and put it in **API key**. The core waits and tries again when it is told to slow down.

**Test source** reads the routes of the route types in the settings, so a refused key shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Route types | required | GTFS route type numbers separated by commas: 0 light rail (Green Line, Mattapan), 1 subway, 2 commuter rail, 3 bus, 4 ferry. |
| API key | none | Kept in Studio's keystore. A key from the MBTA V3 API portal (api-v3.mbta.com), for higher rate limits. Empty reads without a key, at the lower anonymous limit. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `routes` | `id` |  | One row per route: long and short name, description, type, colours, sort order, fare class, directions and line |
| `stops` | `id` |  | One row per stop, station, platform or entrance: name, description, position, location type, platform, municipality, address, wheelchair boarding, vehicle type, parent station and fare zone |
| `alerts` | `id` |  | One row per current alert: header, description, effect, cause, severity, lifecycle, service effect, link, created and changed, active periods and what it affects |

Alerts are those in effect when the sync runs, so this is a snapshot; every stream is a full refresh. Route types are the GTFS numbers: 0 light rail, 1 subway, 2 commuter rail, 3 bus, 4 ferry. Reading buses (3) gives thousands of stops.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
