# Inlet source: OpenAQ

Reads chosen air quality monitoring locations, their sensors and measurements, and the measured parameters from [OpenAQ](https://openaq.org/) into a warehouse, through its API v3.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OpenAQ's API documentation, in the shape it documents. This source has **not been run against a real OpenAQ account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-openaq-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OpenAQ**, and fill in the form.

## Signing in

**API key**: sign up at explore.openaq.org and copy the key from your account settings; it is sent in the `X-API-Key` header and kept in Studio's keystore. **Location IDs** are the numbers in the locations' explore.openaq.org addresses.

**Test source** reads the first location.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. An OpenAQ API key (explore.openaq.org, account settings). Sent in the X-API-Key header. |
| Location IDs | required | OpenAQ location IDs, separated by commas, like 2178,8118 (the number in a location's explore.openaq.org address). |
| Start date | none | Read measurements from this day on (YYYY-MM-DD). Empty reads the last 7 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `locations` | `id` |  | The chosen locations, with country, provider, coordinates and first and last measurement times |
| `sensors` | `id` |  | Each location's sensors, with the parameter and the latest value |
| `measurements` | `sensor_id`, `datetime_from` | `datetime_from` | Measurements of every sensor, one row per period |
| `parameters` | `id` |  | The parameters OpenAQ measures (PM2.5, ozone and so on) with their units |

`measurements` reads each sensor from the newest period already read, going back a day; the saved point is shared by all sensors, so a sensor that reports more than a day late can miss periods. The other streams are read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
