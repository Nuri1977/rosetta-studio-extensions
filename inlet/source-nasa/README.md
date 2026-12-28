# Inlet source: NASA Open APIs

Reads open data from [NASA's APIs](https://api.nasa.gov/) into a warehouse: the Astronomy Picture of the Day, near-Earth asteroids passing close to Earth, and space weather events from the DONKI database (solar flares, coronal mass ejections and geomagnetic storms).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NASA's API documentation, in the shape it documents. This source has **not been run against a real NASA account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nasa-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NASA Open APIs**, and fill in the form.

## Signing in

A free **API key** from api.nasa.gov, sent in the api_key query parameter. DEMO_KEY works for a try, but allows only a few requests an hour.

**Test source** reads today's Astronomy Picture of the Day.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A free key from api.nasa.gov (sign up with your name and email). DEMO_KEY works for a try, with a much lower hourly limit. |
| Start date | none | The first day to read. Empty starts 30 days ago. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `apod` | `date` | `date` | One row per day: the picture's title, explanation and links |
| `neo_close_approaches` | `id`, `close_approach_date` | `close_approach_date` | One row per asteroid and close approach day, with size, speed and miss distance |
| `solar_flares` | `flr_id` | `begin_time` | One row per solar flare |
| `coronal_mass_ejections` | `activity_id` | `start_time` | One row per coronal mass ejection, with its analyses as JSON |
| `geomagnetic_storms` | `gst_id` | `start_time` | One row per geomagnetic storm, with its Kp index readings as JSON |

Every stream reads in date windows (7 days for the asteroid feed, which allows no more, 30 or 90 days for the others) from the saved date on, so a long first history is many requests: with a real key NASA allows 1,000 an hour.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
