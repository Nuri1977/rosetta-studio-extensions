# Inlet source: SeatGeek

Reads data from the [SeatGeek Platform API](https://platform.seatgeek.com/) into a warehouse: upcoming events in a city or of the performers you choose, with the ticket price stats at the time of reading, the venues, the performers themselves and the event categories (taxonomies).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SeatGeek's API documentation, in the shape it documents. This source has **not been run against a real SeatGeek account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-seatgeek-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SeatGeek**, and fill in the form.

## Signing in

The client id of a SeatGeek Platform app (seatgeek.com/account/develop), and its secret where the app has one.

**Test source** asks for the event categories.

## Settings

| Field | Default | Notes |
|---|---|---|
| Client id | required | Kept in Studio's keystore. The client id of a SeatGeek Platform app (seatgeek.com/account/develop). |
| Client secret | none | Kept in Studio's keystore. Optional. The app's secret, sent with the id where the app has one. |
| City | none | Optional. Read only events and venues in this city, such as Chicago. Empty reads every city (a very large read). |
| Performers | none | Optional. Performer slugs, separated by commas, such as taylor-swift or chicago-cubs, to read the events of (and the performers themselves). Empty reads every performer's events in the city. |
| Search | none | Optional. Words to search events for, such as jazz. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `events` | `id` |  | One row per upcoming event: title, type, status, start time, venue, performers, listing count and ticket prices |
| `venues` | `id` |  | One row per venue: name, address, city, country, time zone, capacity and location |
| `performers` | `id` |  | One row per chosen performer: name, type, score, upcoming event count and genres |
| `taxonomies` | `id` |  | One row per event category: name, parent and rank |

events reads every event from today on, on each sync, so the price stats are refreshed and past events stay as they were last read. Start times in UTC come without a zone and are kept as UTC.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
