# Inlet source: RescueTime

Reads the daily summaries and the time spent per activity and category of a [RescueTime](https://www.rescuetime.com/) account into a warehouse, through its API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from RescueTime's API documentation, in the shape it documents. This source has **not been run against a real RescueTime account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-rescuetime-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → RescueTime**, and fill in the form.

## Signing in

**API key**: in RescueTime, **Account → API & Integrations → API key management**, make a key. It is sent as the `key` query parameter, as RescueTime asks.

**Test source** reads the daily summary feed. The key is kept in Studio's keystore.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | required | Kept in Studio's keystore. A RescueTime API key: Account → API & Integrations → API key management. |
| Start date | none | Read activities and categories from this day (YYYY-MM-DD). Empty for the last 30 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `daily_summary` | `id` |  | One row per day RescueTime summed up (about the last two weeks), with the productivity pulse and the hours per productivity level |
| `activities` | `date`, `name` | `date` | Seconds spent per day on each app or site, with its category and productivity score (-2 to 2) |
| `categories` | `date`, `name` | `date` | Seconds spent per day in each category |

The Analytic Data API answers rows as lists (date, seconds, people, name and so on); the source names them. Activities and categories are read by day from the last day read, two days back, and from the start date (or the last 30 days) on the first sync; pick incremental with dedupe on the date and name. The daily summary feed is read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
