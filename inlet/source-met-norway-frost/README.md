# Inlet source: MET Norway Frost

Reads weather observations from the [Norwegian Meteorological Institute](https://frost.met.no/) (MET Norway) Frost API into a warehouse: the values of the elements you choose (air temperature, wind, precipitation and many more) at the stations you choose, the weather stations of a country, and the list of elements.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from MET Norway's API documentation, in the shape it documents. This source has **not been run against a real MET Norway account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-met-norway-frost-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → MET Norway Frost**, and fill in the form.

## Signing in

A **client ID**: ask for one, free, at frost.met.no/auth/requestCredentials.html. Frost sends a client ID and a client secret; only the ID is needed, and it is sent as the user name of basic sign-in.

**Test source** reads one element, so a refused client ID shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Client ID | required | Kept in Studio's keystore. Your Frost client ID. Ask for one at frost.met.no/auth/requestCredentials.html; the client secret is not needed. |
| Stations | required | Station ids, separated by commas, such as SN18700 (Oslo Blindern). The stations stream lists them. |
| Elements | `air_temperature` | Element ids, separated by commas, such as air_temperature,wind_speed,sum(precipitation_amount PT1H). The elements stream lists them. |
| Start date | none | The first day of observations to read. Empty starts seven days ago. |
| Country of stations | `NO` | The country code for the stations stream, such as NO, SE or DK. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `observations` | `source_id`, `element_id`, `reference_time`, `time_offset`, `time_resolution`, `time_series_id` | `reference_time` | One row per station, element, time and series: the value, unit, offset and resolution of the time, the sensor level, and the performance, exposure and quality codes |
| `stations` | `id` |  | One row per weather station of the country: id, name, position, height, county, municipality, holders and when it started |
| `elements` | `id` |  | One row per element Frost measures: id, name, description, unit, status, category and its older MET code |

Observations are read 30 days at a time from where the read starts, one station after another; a station with no values in a window (Frost answers 404, No data found) is skipped. Each incremental sync reads again from two days before the saved time, because stations report late now and then; the key dedupes those rows.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
