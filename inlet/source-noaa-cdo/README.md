# Inlet source: NOAA Climate Data Online

Reads daily weather observations, such as the highest and lowest temperature, rain and snow, of the weather stations you pick from the Global Historical Climatology Network daily (GHCN daily) dataset, the stations of an area and the list of datasets from [NOAA Climate Data Online](https://www.ncei.noaa.gov/cdo-web/) into a warehouse, through the [CDO web services v2](https://www.ncdc.noaa.gov/cdo-web/webservices/v2).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NOAA's API documentation, in the shape it documents. This source has **not been run against a real NOAA account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-noaa-cdo-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NOAA Climate Data Online**, and fill in the form.

## Signing in

CDO needs a free **Token**: ask for one on the CDO token page with your email address, and NOAA mails it to you. Fill in the **Stations** to read as GHCN daily ids, like `GHCND:USW00094728`; the station search on the CDO site shows them, as does the `stations` stream once you fill in an **Area for stations**.

**Test source** looks up the stations.

## Settings

| Field | Default | Notes |
|---|---|---|
| Token | required | Kept in Studio's keystore. Your CDO web services token; NOAA mails one to you when you ask for it on the CDO token page. |
| Stations | required | GHCN daily stations to read, separated by commas, like GHCND:USW00094728 (New York Central Park). The stations stream lists them for an area. |
| Data types | `TMAX,TMIN,PRCP` | Which values to read, separated by commas, like TMAX,TMIN,PRCP,SNOW. Empty reads every value the stations have. |
| Units | `metric` | Metric (degrees Celsius, millimetres) or standard (degrees Fahrenheit, inches). |
| Area for stations | none | Also list the GHCN daily stations of this area, like FIPS:MK (a country) or FIPS:36 (New York State). Empty leaves the stations stream out. |
| Start date | none | Read observations from this day on (YYYY-MM-DD). Empty reads the last year. |
| Days read again | `7` | Each sync reads this many days before the last observation again, as stations report late. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `daily_observations` | `station`, `date`, `datatype` | `date` | One row per station, day and data type: the value in the units picked, and NOAA's measurement, quality and source flags |
| `stations` | `id` |  | The GHCN daily stations of the area picked, with their position, height and the days they have data for (only with an area filled in) |
| `datasets` | `id` |  | The datasets Climate Data Online has, with the days they cover |

`daily_observations` reads up to 360 days a request window and 1,000 values a request, as the API allows at most a year per request. NOAA allows 5 requests a second and 10,000 a day per token.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
