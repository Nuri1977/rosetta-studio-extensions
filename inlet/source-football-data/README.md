# Inlet source: football-data.org

Reads football (soccer) data from [football-data.org](https://www.football-data.org/) into a warehouse: the competitions your plan covers, and for the competitions you name the teams, every match of the season with its score, the standings tables and the top scorers.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from football-data.org's API documentation, in the shape it documents. This source has **not been run against a real football-data.org account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-football-data-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → football-data.org**, and fill in the form.

## Signing in

An **API token** from football-data.org, sent in the X-Auth-Token header. The free plan covers a dozen top competitions and allows 10 calls a minute; the core waits and tries again when it is told to slow down.

**Test source** reads the first competition in the settings, so a token without access to it shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| API token | required | Kept in Studio's keystore. Your API token from football-data.org, sent as X-Auth-Token. |
| Competitions | `PL` | Competition codes separated by commas, such as PL (Premier League), CL (Champions League), PD, BL1, SA or FL1 (the code column of the competitions stream). The free plan covers a dozen of them. |
| Season | none | The year a season starts in, such as 2025. Empty reads the current season. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `competitions` | `id` |  | One row per competition your plan covers, with its current season |
| `teams` | `competition`, `id` |  | One row per competition named in the settings and team |
| `matches` | `id` |  | One row per match of the season, with status and score |
| `standings` | `competition`, `stage`, `type`, `group_name`, `team_id` |  | One row per competition, table and team: position, games, goals and points |
| `scorers` | `competition`, `player_id` |  | One row per competition and player among the top scorers |

Each sync reads the whole season of each competition again (one call per competition and stream), so finished matches and changed tables come in as they change.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
