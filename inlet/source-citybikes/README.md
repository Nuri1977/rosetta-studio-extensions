# Inlet source: CityBikes

Reads public bike sharing data from the [CityBikes](https://citybik.es/) API, which gathers more than 600 bike sharing systems, into a warehouse: every network (city, country, operator) and, for the networks you name, each station with its free bikes, empty docks, e-bikes and update time.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from CityBikes's API documentation, in the shape it documents. This source has **not been run against a real CityBikes account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-citybikes-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → CityBikes**, and fill in the form.

## Signing in

Nothing: the CityBikes API is public and needs no key. It asks for fair use, so sync stations every few minutes at most.

**Test source** reads the first network in the settings, so a misspelt id shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Networks | required | CityBikes network ids separated by commas, such as velib or citi-bike-nyc. The networks stream lists them all. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `networks` | `id` |  | One row per bike sharing network: name, operating companies, city, country, latitude and longitude, and its address in the API |
| `stations` | `network`, `id`, `timestamp` | `timestamp` | One row per station reading: network, station, place, free bikes, empty docks, update time, and the extra fields the system gives (uid, address, docks, e-bikes, renting, returning) with all of them as JSON |

An incremental sync keeps only the station readings newer than the saved time, so syncing often builds a history of how many bikes each station had; a full refresh keeps the latest reading of every station. The extra fields differ between systems, so some are empty for some networks.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
