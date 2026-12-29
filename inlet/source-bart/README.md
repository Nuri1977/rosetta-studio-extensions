# Inlet source: BART

Reads the [BART](https://api.bart.gov/docs/overview/index.aspx) (Bay Area Rapid Transit) Legacy API into a warehouse: the stations and their places, the routes and their colors, the real-time departures from one station or all of them, and the current service advisories.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from BART's API documentation, in the shape it documents. This source has **not been run against a real BART account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-bart-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → BART**, and fill in the form.

## Signing in

BART publishes one public key for everyone, and the source uses it when **API key** is empty. You can also register your own key at api.bart.gov and put it in **API key**; Studio keeps it in its keystore.

**Test source** asks for the stations.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | none | Kept in Studio's keystore. Your own key from api.bart.gov. Empty uses the public key that BART publishes for everyone. |
| Departures from | `ALL` | A station abbreviation, such as 12TH or EMBR, for real-time departures, or ALL for every station. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `stations` | `abbr` |  | One row per station: abbreviation, name, latitude and longitude, address, city, county, state and ZIP code |
| `routes` | `route_id` |  | One row per route: id, name, abbreviation, number and color |
| `departures` | `station_abbr`, `destination_abbr` |  | One row per station and destination: names, whether the train is limited, and the next trains (minutes, platform, direction, cars, color, bike flag, delay) as JSON |
| `advisories` | `id`, `station` |  | One row per advisory: id, station, type, description, text message, posted and expires (as BART writes them) |

Departures and advisories show the moment of the sync, so each sync reads them again. BART writes the posted and expires times as text in Pacific time, such as Sun Dec 27 2026 10:02 AM PST; they are kept as text.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
