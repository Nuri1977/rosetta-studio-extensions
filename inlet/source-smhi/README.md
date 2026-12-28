# Inlet source: SMHI Open Data

Reads weather observations from the [Swedish Meteorological and Hydrological Institute](https://opendata.smhi.se/) (SMHI) into a warehouse: the values of one parameter (air temperature, wind, precipitation and others) for the stations you choose, the stations that measure it, and the list of parameters.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from SMHI's API documentation, in the shape it documents. This source has **not been run against a real SMHI account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-smhi-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → SMHI Open Data**, and fill in the form.

## Signing in

Nothing: SMHI's open data API is public and needs no key.

**Test source** reads the parameter's station list, so a wrong parameter number shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Stations | required | Station numbers, separated by commas, such as 98210 (Stockholm). The stations stream lists them all. |
| Parameter | `1` | The parameter number, such as 1 (air temperature each hour), 4 (wind speed) or 7 (precipitation each hour). The parameters stream lists them all. |
| Period | `latest-months` | How far back each read goes: the last hour, the last day, or the last four months. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `observations` | `station_id`, `parameter`, `observed_at` | `observed_at` | One row per station and observation time: the value, its quality code (G checked, Y not checked yet) and, for daily or monthly values, the period it covers |
| `stations` | `id` |  | One row per station that measures the parameter: name, owner, position, height, whether it is active, and its first and latest observations |
| `parameters` | `id` |  | One row per parameter: number, title, summary and unit |

SMHI's API has no way to ask for values since a time, so each sync reads the chosen period for every station again; with an incremental sync and dedupe on station, parameter and time, the warehouse keeps every hour it has seen, also after it leaves the period. Pick latest-months for the first sync (about four months back); SMHI keeps older, checked values only as CSV archives, which this source does not read. A station with no data for the parameter answers 404 and stops the sync; check the stations stream first.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
