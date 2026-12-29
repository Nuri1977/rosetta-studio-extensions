# Inlet source: NHL

Reads National Hockey League data from the public web API that the NHL's own web site uses (api-web.nhle.com) into a warehouse: the current standings, this week's schedule, game scores day by day from a start date, and the current rosters of the teams you choose.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from NHL's API documentation, in the shape it documents. This source has **not been run against a real NHL account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-nhl-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → NHL**, and fill in the form.

## Signing in

Nothing: the API is open and needs no key. The NHL does not document it as a public API, so it can change without notice.

**Test source** asks for the standings.

## Settings

| Field | Default | Notes |
|---|---|---|
| Scores start date | none | The first day of game scores to read. Empty starts 7 days ago; an early day reads that history too (one request per day). |
| Teams | `TOR,MTL` | Team abbreviations, separated by commas, such as TOR or BOS, to read the current rosters of. Empty leaves rosters out. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `standings` | `date`, `team` |  | One row per team and day: conference, division, games, wins, losses, points, goals and streak |
| `schedule` | `id` |  | One row per game this week: day, start time, state, venue and the two teams |
| `scores` | `id` | `game_date` | One row per game from the start date on: the same fields with the scores and last period |
| `rosters` | `team`, `id` |  | One row per player of a chosen team: name, number, position, group, size, birth date and place |

scores asks for one day at a time from the saved day on, and reads that day again so a game that ended late gets its final score. Names come in several languages; the default (usually English) one is kept.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
