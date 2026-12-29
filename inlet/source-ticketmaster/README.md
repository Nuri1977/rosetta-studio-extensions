# Inlet source: Ticketmaster Discovery

Reads event listings from the [Ticketmaster Discovery API](https://developer.ticketmaster.com/) into a warehouse: upcoming events (dates, status, prices, venue, classification) for a country and optionally a city or keyword, the country's venues, and Ticketmaster's segments and genres.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Ticketmaster's API documentation, in the shape it documents. This source has **not been run against a real Ticketmaster account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-ticketmaster-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Ticketmaster Discovery**, and fill in the form.

## Signing in

The **Consumer Key** of an app on developer.ticketmaster.com, sent in the apikey query parameter. A new app gets the Discovery API by default.

**Test source** reads the first classification.

## Settings

| Field | Default | Notes |
|---|---|---|
| Consumer key | required | Kept in Studio's keystore. The Consumer Key of an app on developer.ticketmaster.com (My Apps). |
| Country code | `US` | Two-letter country code of the events and venues to read, such as US, GB or DE. |
| City | none | Only events in this city. Empty reads the whole country. |
| Keyword | none | Only events and venues that match this word, such as an artist or a team. Empty reads all. |
| Days ahead | `90` | How many days of upcoming events to read, from today. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `events` | `id` |  | One row per upcoming event in the next days, with its first venue, price range and classification |
| `venues` | `id` |  | One row per venue in the country (and keyword) |
| `classifications` | `segment_id` |  | One row per segment (Music, Sports and so on), with its genres as JSON |

Every stream is a full refresh of what Ticketmaster lists now; events are read in 7-day windows over the days ahead. The Discovery API returns at most 1,000 results per search, so in a busy country set a city or keyword, or fewer days, or the venue list stops at 1,000. A key allows 5,000 requests a day and 5 a second.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
