# Inlet source: TVmaze

Reads chosen TV shows with their seasons, episodes and cast, and a country's daily TV schedule, from [TVmaze](https://www.tvmaze.com/) into a warehouse, through its public API.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from TVmaze's API documentation, in the shape it documents. This source has **not been run against a real TVmaze account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-tvmaze-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → TVmaze**, and fill in the form.

## Signing in

TVmaze's API needs no account or key. Fill in the **Show IDs** (the number in a show's tvmaze.com address, like 82 in tvmaze.com/shows/82/game-of-thrones) and, for the schedule, a two-letter **Schedule country**. TVmaze allows about 20 requests every 10 seconds; the core waits when it is told to slow down.

**Test source** reads the first show.

## Settings

| Field | Default | Notes |
|---|---|---|
| Show IDs | required | TVmaze show IDs, separated by commas, like 82,169 (the number in a show's tvmaze.com address). |
| Schedule country | `US` | Two-letter country code for the daily schedule, like US or GB. |
| Schedule start date | none | Read the schedule from this day on (YYYY-MM-DD). Empty reads the last 7 days. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `shows` | `id` |  | The chosen shows, with network, rating, status and outside IDs |
| `seasons` | `id` |  | Seasons of each chosen show |
| `episodes` | `id` |  | Episodes of each chosen show |
| `cast` | `show_id`, `person_id`, `character_id` |  | Cast of each chosen show: the person and the character |
| `schedule` | `id` | `airstamp` | Episodes airing in the country, one day at a time |

`schedule` reads one request a day from the last air time it saw, so a long start date means many requests; the other streams are read whole.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
