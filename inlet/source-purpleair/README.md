# Inlet source: PurpleAir

Reads air quality data from [PurpleAir](https://www.purpleair.com/) sensors into a warehouse: the averaged history of the sensors you choose (particles PM1.0, PM2.5 and PM10, temperature, humidity and pressure) and each sensor's details and latest readings.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from PurpleAir's API documentation, in the shape it documents. This source has **not been run against a real PurpleAir account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-purpleair-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → PurpleAir**, and fill in the form.

## Signing in

A **read API key** from develop.purpleair.com. PurpleAir charges points for each request, by the fields and rows it returns; new accounts get free points to start.

**Test source** asks PurpleAir about the key, so a wrong key or a write key shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Read API key | required | Kept in Studio's keystore. A read key from develop.purpleair.com. Each request uses points from your account. |
| Sensors | required | Sensor index numbers, separated by commas, such as 131075. The number is in the sensor's page address on the PurpleAir map. |
| History average | `60` | Minutes each history row averages: 10, 30, 60, 360 or 1440 (a day). |
| Start date | none | The first day of history to read. Empty starts seven days ago. |
| Private sensor key | none | Kept in Studio's keystore. Optional. The read key of private sensors, for the sensors stream. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `sensor_history` | `sensor_index`, `time_stamp` | `time_stamp` | One row per sensor and averaged period: humidity, temperature, pressure and particle readings (PM1.0, PM2.5 and PM10, the ATM and CF=1 values and the ALT estimate) |
| `sensors` | `sensor_index` |  | One row per chosen sensor: name, inside or outside, position, model, hardware, firmware, when it was made, changed and last seen, signal, and its latest readings |

History is read one span at a time for each sensor (14 days for hourly averages, 2 days for 10-minute ones), from the saved time less a day, since sensors upload late now and then. Each request costs points, so start with a short start date. Particle values are as PurpleAir reports them; apply the US EPA correction in a dbt model if you need it.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
