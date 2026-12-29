# Inlet source: Environment Agency Flood Monitoring

Reads the [Environment Agency](https://environment.data.gov.uk/flood-monitoring/doc/reference)'s real-time flood monitoring API for England into a warehouse: flood warnings and alerts in force, flood areas, monitoring stations and their measures, the latest reading of every measure, and the reading history of the stations you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Environment Agency's API documentation, in the shape it documents. This source has **not been run against a real Environment Agency account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-uk-flood-monitoring-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Environment Agency Flood Monitoring**, and fill in the form.

## Signing in

Nothing: the open data API needs no key. It is published under the Open Government Licence; say where the data came from when you use it.

**Test source** asks for the flood warnings in force.

## Settings

| Field | Default | Notes |
|---|---|---|
| Stations | none | Station references, separated by commas, such as 1491TH or E2043, to read the reading history of. Empty leaves the readings stream out. |
| Start date | none | The first day of readings to read. Empty starts 1 day ago; the service keeps about four weeks of readings here. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `floods` | `flood_area_id` |  | One row per flood warning or alert in force: area, severity, message, county, river or sea and times |
| `flood_areas` | `notation` |  | One row per flood area: label, county, river or sea, warning code and location |
| `stations` | `station_reference` |  | One row per monitoring station: reference, label, river, catchment, town, status, location and date opened |
| `measures` | `notation` |  | One row per measure: what it measures (level, flow, rainfall), qualifier, period, unit and station |
| `latest_readings` | `measure`, `date_time` |  | One row per measure: its latest reading and time |
| `readings` | `measure`, `date_time` | `date_time` | One row per reading of the chosen stations: measure, value and time |

readings asks from the saved time, sorted, 2,000 at a time; the service keeps only recent readings there (about four weeks), so a start date further back reads less. Times of flood warnings come without a time zone and are kept as if UTC.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
