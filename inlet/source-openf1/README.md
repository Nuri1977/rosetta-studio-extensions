# Inlet source: OpenF1

Reads Formula 1 timing data from [OpenF1](https://openf1.org/), a free and open API, into a warehouse: the meetings (Grands Prix) and sessions (practice, qualifying, sprint and race) of the seasons you name, with places and times, and for each session already held, its drivers and teams and its results (position, laps, points, time and gap to the leader).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OpenF1's API documentation, in the shape it documents. This source has **not been run against a real OpenF1 account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-openf1-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OpenF1**, and fill in the form.

## Signing in

Nothing: OpenF1's historical data is free and needs no key (a key is only needed for live data during a session, which this source does not read). OpenF1 limits how often it can be called, and the core waits and tries again when it is told to slow down.

**Test source** reads the meetings of the first season in the settings, so a season with no data shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Seasons | required | Season years separated by commas, such as 2024,2025. OpenF1 has data from 2023 on. |
| API address | `https://api.openf1.org/v1` | Where to read from. Change it only for an OpenF1 you host yourself. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `meetings` | `meeting_key` |  | One row per meeting: name, official name, place, circuit, start and year |
| `sessions` | `session_key` |  | One row per session: name, type, meeting, start and end, place and circuit |
| `drivers` | `session_key`, `driver_number` |  | One row per session held and driver: number, names, acronym, team and team colour |
| `session_results` | `session_key`, `driver_number` |  | One row per session held and driver: position, laps, points, DNF, DNS and DSQ, time and gap to the leader |

Drivers and results are read one call per session that has ended, so a whole season makes a few hundred calls. In qualifying, time and gap are lists with one value per part (Q1, Q2, Q3), so both columns are JSON. Every stream is a full refresh, since results can be changed after a race.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
