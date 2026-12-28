# Inlet source: National Park Service

Reads data about US national parks from the [National Park Service API](https://www.nps.gov/subjects/developer/) into a warehouse: every park with its activities, fees and hours, current alerts, campgrounds, visitor centers, news releases and the list of activities.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from National Park Service's API documentation, in the shape it documents. This source has **not been run against a real National Park Service account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nps-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → National Park Service**, and fill in the form.

## Signing in

An **API key** from the NPS developer site, sent in the X-Api-Key header. The key allows about 1,000 calls an hour.

**Test source** counts the parks that match the settings.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your key from the NPS developer site (developer.nps.gov), sent as X-Api-Key. |
| Parks | none | Park codes separated by commas, such as yell or grca (the park_code column of the parks stream). Empty reads every park. |
| States | none | Two-letter state codes separated by commas, such as CA or WY. Empty reads every state. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `parks` | `id` |  | One row per park, with location, activities, topics, fees and hours |
| `alerts` | `id` |  | One row per current alert (closures, cautions, information) |
| `campgrounds` | `id` |  | One row per campground, with sites, fees and amenities |
| `visitor_centers` | `id` |  | One row per visitor center |
| `news_releases` | `id` |  | One row per news release |
| `activities` | `id` |  | One row per activity the parks offer |

Every stream gives the data as it is now, so run the sync on a schedule; use append mode to keep the alerts that end. Parks and states narrow every stream but activities.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
