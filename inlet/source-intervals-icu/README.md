# Inlet source: intervals.icu

Reads the activities, wellness days (fitness, fatigue, sleep, weight) and calendar events of an [intervals.icu](https://intervals.icu/) athlete into a warehouse, through its REST API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from intervals.icu's API documentation, in the shape it documents. This source has **not been run against a real intervals.icu account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-intervals-icu-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → intervals.icu**, and fill in the form.

## Signing in

**API key**: in intervals.icu, **Settings → Developer Settings**. It is sent with basic auth and the user name `API_KEY`. **Athlete ID** `0` reads the athlete the key belongs to; a coach can put an athlete's ID (like `i12345`) instead.

**Test source** reads the athlete. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. Your intervals.icu API key: Settings → Developer Settings → API key. |
| Athlete ID | `0` | The athlete to read, like i12345 (shown under Developer Settings). 0 means the athlete the key belongs to. |
| Start date | none | Read activities, wellness and events from this day on (YYYY-MM-DD). Empty for the last two years. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `activities` | `id` | `start_date` | Activities, with distance, time, heart rate, power and training load |
| `wellness` | `id` | `date` | One row a day: fitness, fatigue, form inputs, sleep, HRV and weight |
| `events` | `id` |  | Calendar events: planned workouts, races and notes, up to a year ahead |

Activities and wellness are read in 90-day windows from the start date (the last two years when it is empty). Wellness days are read a week back again on each sync, since values like sleep arrive late; pick incremental with append and dedupe for both. Activities that came from Strava may arrive without their details, as intervals.icu does not pass those on.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
