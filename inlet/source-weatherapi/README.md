# Inlet source: WeatherAPI.com

Reads weather from [WeatherAPI.com](https://www.weatherapi.com/) into a warehouse for the places you name: the current weather, the daily forecast, and hourly weather history (temperature, wind, rain, humidity, cloud and more).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from WeatherAPI.com's API documentation, in the shape it documents. This source has **not been run against a real WeatherAPI.com account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-weatherapi-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → WeatherAPI.com**, and fill in the form.

## Signing in

An **API key** from your WeatherAPI.com account, sent as the key query parameter. Each call counts against your plan's monthly calls.

**Test source** reads the current weather of the first place in the settings.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your API key from your WeatherAPI.com account page. |
| Locations | required | Places separated by semicolons: a city name, latitude,longitude, a postcode or an airport code (iata:LHR), as WeatherAPI.com takes them in q. |
| Forecast days | `3` | Days of forecast to read (the free plan gives 3). |
| History start date | none | The first day of hourly history to read. The free plan keeps the last 7 days. Empty starts 7 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `current` | `location`, `last_updated` |  | One row per place and reading time, with the current weather |
| `forecast_days` | `location`, `date` |  | One row per place and forecast day, with highs, lows, rain and sunrise |
| `history_hourly` | `location`, `time` | `time` | One row per place and hour, with the weather of that hour |

Places are separated by semicolons, because a latitude,longitude place has a comma in it. Hourly history is read from a day before the saved hour, at most 30 days per call, so a long first sync takes several runs. The free plan keeps only the last 7 days of history. A place added to the settings later starts from the saved hour, so run a full refresh after adding one.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
