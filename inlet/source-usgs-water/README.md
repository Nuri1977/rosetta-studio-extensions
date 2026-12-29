# Inlet source: USGS Water Data

Reads the [USGS Water Data APIs](https://api.waterdata.usgs.gov/ogcapi/v0/) into a warehouse for the monitoring sites you choose: the site's details, the latest reading of each parameter, the continuous readings (often every 15 minutes) and the daily values, such as streamflow (00060) and gage height (00065).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from USGS's API documentation, in the shape it documents. This source has **not been run against a real USGS account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-usgs-water-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → USGS Water Data**, and fill in the form.

## Signing in

Nothing is needed; an optional api.data.gov key in **API key** raises the hourly request limit and is sent in the X-Api-Key header.

**Test source** looks up the first site.

## Settings

| Field | Default | Notes |
|---|---|---|
| Sites | required | Monitoring location ids, separated by commas, such as USGS-01646500 (Potomac River near Washington). A bare site number gets USGS- in front. |
| Parameters | `00060,00065` | Parameter codes, separated by commas, such as 00060 (discharge) and 00065 (gage height). Empty reads every parameter. |
| Start date | none | The first day of continuous and daily values to read. Empty starts 7 days ago for continuous values and 1 year ago for daily values. |
| API key | none | Kept in Studio's keystore. Optional api.data.gov key, for more requests an hour than without one. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `monitoring_locations` | `id` |  | One row per chosen site: name, type, state, county, hydrologic unit, altitude, drainage area and location |
| `latest_values` | `id` |  | One row per site and time series: the latest reading, its time, unit and approval status |
| `continuous_values` | `id` | `time` | One row per continuous reading: time series, parameter, time, value, unit, approval status and qualifier |
| `daily_values` | `id` | `time` | One row per daily value: time series, parameter, statistic, day, value, unit and approval status |

This uses the new OGC API that replaces the older USGS water services. Values are read from the saved time on and paged through the API's next links, 10,000 at a time. Provisional values can be revised later; a full refresh reads them again.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
