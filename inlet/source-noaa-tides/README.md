# Inlet source: NOAA Tides and Currents

Reads [NOAA CO-OPS Tides and Currents](https://api.tidesandcurrents.noaa.gov/api/prod/) into a warehouse: the list of water level stations, and for one station its six-minute water levels, air temperatures and high and low tide predictions.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NOAA's API documentation, in the shape it documents. This source has **not been run against a real NOAA account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-noaa-tides-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NOAA Tides and Currents**, and fill in the form.

## Signing in

Nothing: the data and metadata APIs need no key. Times are asked for and kept in UTC.

**Test source** looks up the chosen station.

## Settings

| Field | Default | Notes |
|---|---|---|
| Station | required | The 7-digit station id, such as 9414290 (San Francisco). The stations stream has every id. |
| Datum | `MLLW` | The level water heights are given from. |
| Units | `metric` | Metres and Celsius, or feet and Fahrenheit. |
| Start date | none | The first day of water levels and air temperatures to read. Empty starts 7 days ago. |
| Days of predictions | `7` | How many days of high and low tide predictions to read, from today. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `stations` | `id` |  | One row per water level station: id, name, state, location and time zone |
| `water_levels` | `station`, `time` | `time` | One row per six-minute reading: level from the datum, standard deviation, flags and whether verified |
| `tide_predictions` | `station`, `time` |  | One row per predicted high or low tide in the days ahead |
| `air_temperature` | `station`, `time` | `time` | One row per air temperature reading at the station |

water_levels and air_temperature are read in 30-day windows, the most the data API gives for six-minute data in one request. A reading the station missed comes with an empty value and is kept as null.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
