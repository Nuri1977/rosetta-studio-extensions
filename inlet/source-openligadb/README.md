# Inlet source: OpenLigaDB

Reads the community sports data of [OpenLigaDB](https://api.openligadb.de/index.html) into a warehouse: the leagues it keeps, and for one league and season (Bundesliga by default) the teams, every match with its end result, goals and place, and the table.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from OpenLigaDB's API documentation, in the shape it documents. This source has **not been run against a real OpenLigaDB account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-openligadb-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → OpenLigaDB**, and fill in the form.

## Signing in

Nothing: the API is open and needs no key.

**Test source** asks when the league and season last changed.

## Settings

| Field | Default | Notes |
|---|---|---|
| League | required | The league shortcut, such as bl1 (Bundesliga) or bl2. The leagues stream lists them. |
| Season | required | The year the season starts, such as 2026 for 2026/27. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `leagues` | `league_id` |  | One row per league and season: id, name, shortcut, season and sport |
| `teams` | `team_id` |  | One row per team of the league and season: id, names, icon and group |
| `matches` | `match_id` |  | One row per match: kick-off, matchday, the two teams, whether it is finished, the end result, viewers, and the results, goals and place as JSON |
| `table` | `team_info_id` |  | One row per team: points, goals for and against, matches, wins, losses, draws and goal difference |

Each sync reads the whole league and season again, so results that change are kept up to date. The table answer is the one OpenLigaDB keeps for football leagues.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
