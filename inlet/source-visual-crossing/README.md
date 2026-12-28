# Inlet source: Visual Crossing Weather

Reads daily and hourly weather (temperature, precipitation, wind, pressure, cloud cover, solar radiation and more) from a start date to tomorrow's forecast, and the current conditions, of the places you pick, into a warehouse, through the [Visual Crossing Timeline Weather API](https://www.visualcrossing.com/resources/documentation/weather-api/timeline-weather-api/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Visual Crossing's API documentation, in the shape it documents. This source has **not been run against a real Visual Crossing account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-visual-crossing-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Visual Crossing Weather**, and fill in the form.

## Signing in

Make an account at [Visual Crossing](https://www.visualcrossing.com/) and copy your **API key** from your account page. List the **Places**, separated by semicolons, like Skopje,MK;London,UK, and pick **Units**. Each day of each place counts as a record of your plan.

**Test source** reads the current conditions of the first place.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your key from your Visual Crossing account page. |
| Places | required | Places separated by semicolons: a town with its country (Skopje,MK), an address, a postcode or latitude,longitude (41.99,21.43). |
| Units | `metric` | Metric (°C, mm, km/h), US (°F, inches, mph), UK (°C, mm, mph) or base (Kelvin, m/s). |
| Start date | none | The first day of history to read. Each day of each place counts as one record of your plan. Empty starts 7 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `days` | `location`, `date` | `date` | One row per place and day: high, low and mean temperature, feels-like, humidity, precipitation, snow, wind, pressure, cloud cover, sun and moon times and conditions, observed or forecast |
| `hours` | `location`, `time` | `time` | One row per place and hour: temperature, humidity, precipitation, wind, pressure, cloud cover, UV and conditions, with the local time |
| `current_conditions` | `location` |  | The current conditions of each place, with its resolved address, position and time zone |

Days and hours are read from the start date to tomorrow, one request a place; later syncs read the last two days again, since recent figures and the forecast change. Current conditions are read whole on each sync.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
