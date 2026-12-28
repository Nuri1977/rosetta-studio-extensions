# Inlet source: World Air Quality Index

Reads air quality from the [World Air Quality Index](https://aqicn.org/api/) project into a warehouse: for each station or city you choose, the current air quality index, the main pollutant and the index of each pollutant with the weather, and the daily forecast of PM2.5, PM10, ozone and UV.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from World Air Quality Index's API documentation, in the shape it documents. This source has **not been run against a real World Air Quality Index account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-aqicn-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → World Air Quality Index**, and fill in the form.

## Signing in

A **token** from aqicn.org/data-platform/token, free for non-commercial use. The API answers HTTP 200 also when it refuses a token, and the source stops with its reason.

**Test source** reads the first station, so a wrong token or station shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Token | required | Kept in Studio's keystore. Your data platform token from aqicn.org/data-platform/token. |
| Stations | required | Stations or cities, separated by commas: a station id with @ (such as @1451), a city name (such as skopje), or geo:lat;lng for the nearest station. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `current` | `idx`, `measured_at` | `measured_at` | One row per station and measuring time: index, main pollutant, city, position, local time zone, the index of each pollutant (PM2.5, PM10, ozone, NO2, SO2, CO), the weather and the data's sources |
| `forecast` | `idx`, `pollutant`, `day` |  | One row per station, pollutant and day: average, lowest and highest forecast index |

The API gives only the current hour of each station, so run syncs often (each hour) to build a history; an incremental sync with dedupe on station and time keeps each hour once. Pollutant values are index values on the US EPA scale, not concentrations. Mind the data platform's terms: credit the stations' sources, which the attributions column lists.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
