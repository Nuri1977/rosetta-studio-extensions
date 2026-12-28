# Inlet source: Sveriges Riksbank

Reads the interest and exchange rate series of [Sveriges Riksbank](https://www.riksbank.se/), Sweden's central bank (the policy rate, market rates and SEK exchange rates), the daily observations of the series you pick and their latest values, into a warehouse, through the open [SWEA API](https://developer.api.riksbank.se/).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Sveriges Riksbank's API documentation, in the shape it documents. This source has **not been run against a real Sveriges Riksbank account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-riksbank-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Sveriges Riksbank**, and fill in the form.

## Signing in

The SWEA API is open, so a key is not needed. List the **Series** ids to read, like SECBREPOEFF,SEKEURPMI. For higher request limits, add a **Subscription key** from the Riksbank API portal.

**Test source** reads the latest value of the first series.

## Settings

| Field | Default | Notes |
|---|---|---|
| Series | required | SWEA series ids separated by commas, like SECBREPOEFF (policy rate), SEKEURPMI or SEKUSDPMI (exchange rates). The series list always has every series. |
| Start date | none | The first day of observations to read. Empty starts on Jan 1 2020. |
| Subscription key | none | Kept in Studio's keystore. Optional: a key from the Riksbank API portal for higher limits. The API also answers without one, at a lower rate. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `series` | `series_id` |  | Every SWEA series: id, source, group, short, mid and long description, first and last day and whether it is closed |
| `observations` | `series_id`, `date` | `date` | One row per series and banking day: the value |
| `latest_observations` | `series_id` |  | The latest value of each series you pick, with its day |

The series list and latest values are read whole on each sync. Observations are read from the start date, one request a series, and later syncs start at the last saved day.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
