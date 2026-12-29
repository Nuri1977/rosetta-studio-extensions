# Inlet source: Open-Meteo

Reads hourly and daily weather forecasts, past daily weather and hourly air quality for the places you choose from [Open-Meteo](https://open-meteo.com/) into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Open-Meteo's API documentation, in the shape it documents. This source has **not been run against a real Open-Meteo account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-open-meteo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Open-Meteo**, and fill in the form.

## Signing in

Open-Meteo's free API needs no account or key, and is for non-commercial use. Fill in the **Places** as latitude,longitude pairs. For commercial use, buy a plan and paste its **API key**; the source then uses Open-Meteo's customer servers.

**Test source** reads one day of forecast for the places.

## Settings

| Field | Default | Notes |
|---|---|---|
| Places | required | Each place as latitude,longitude in degrees, places separated by ; or new lines, like 41.99,21.43;52.37,4.89. |
| Forecast days | `7` | How many days of forecast to read, 1 to 16. |
| Start date | none | Read past daily weather from this day on (YYYY-MM-DD). Empty reads the last 90 days. |
| Days read again | `7` | Past weather is corrected for a while after the day, so each sync reads this many days again. |
| Temperature unit | `celsius` | celsius or fahrenheit. |
| Wind speed unit | `kmh` | kmh, ms, mph or kn. |
| Precipitation unit | `mm` | mm or inch. |
| API key | none | Kept in Studio's keystore. Only for a paid Open-Meteo plan; it is sent as the apikey parameter to the customer servers. Empty uses the free servers, which are for non-commercial use. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `forecast_hourly` | `location`, `time` |  | Hourly forecast for each place: temperature, humidity, rain, snow, cloud, pressure, wind and weather code |
| `forecast_daily` | `location`, `date` |  | Daily forecast for each place: highs and lows, sunrise and sunset, rain, wind and UV index |
| `historical_daily` | `location`, `date` | `date` | Past daily weather for each place, from the historical weather (reanalysis) data, one 30-day request at a time |
| `air_quality_hourly` | `location`, `time` |  | Hourly air quality forecast for each place: particles, gases and the European and US air quality index (up to 7 days) |

`historical_daily` stops 5 days before today, because the past weather data comes with a delay, and reads the last days again on each sync (Days read again). Each row keeps the place as you wrote it in `location`; `latitude` and `longitude` are the grid point Open-Meteo used.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
