# Inlet source: OpenWeatherMap

Reads weather from [OpenWeatherMap](https://openweathermap.org/) into a warehouse for the cities you name: the current weather, the 5 day forecast in 3 hour steps, and where each city is.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OpenWeatherMap's API documentation, in the shape it documents. This source has **not been run against a real OpenWeatherMap account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-openweathermap-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OpenWeatherMap**, and fill in the form.

## Signing in

An **API key** from the API keys page of your OpenWeatherMap account, sent in the appid query parameter. The free plan covers these endpoints. A new key can take a couple of hours to work.

**Test source** reads the current weather of the first city.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An API key from the API keys page of your OpenWeatherMap account (the free plan works). |
| Cities | required | The cities to read, separated by semicolons, each as name and country code: London,GB; Skopje,MK. |
| Units | `metric` | metric (Celsius, m/s), imperial (Fahrenheit, mph) or standard (Kelvin, m/s). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `cities` | `query` |  | One row per city named in the settings: its name, country and coordinates |
| `current_weather` | `city_id`, `observed_at` |  | One row per city and reading time |
| `forecast` | `query`, `forecast_at` |  | One row per city and 3 hour step of the next 5 days |

Every stream is a full refresh of what OpenWeatherMap says now. To keep a history, sync on a schedule in append mode: current weather and forecast rows carry their reading or forecast time.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
