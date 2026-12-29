# Inlet source: TheSportsDB

Reads sports data from [TheSportsDB](https://www.thesportsdb.com/), a crowd-sourced sports database, into a warehouse: every league, and for the leagues you name their seasons, teams with stadiums, and the events of one season with teams, scores, round, venue and status.

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)); it has no code of its own. It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from TheSportsDB's API documentation, in the shape it documents. This source has **not been run against a real TheSportsDB account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-thesportsdb-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → TheSportsDB**, and fill in the form.

## Signing in

With an **API key**, which is part of each address. The free test key 123 works for trying it out, with fewer results a call; members get their own key. Studio keeps it in its keystore.

**Test source** reads the list of leagues.

## Settings

| Field | Default | Notes |
|---|---|---|
| API key | `123` | Kept in Studio's keystore. Your TheSportsDB key (Patreon members get their own). The free test key is 123, with fewer results a call. |
| League IDs | required | TheSportsDB league IDs separated by commas, such as 4328 (English Premier League) or 4387 (NBA): the id_league column of the leagues stream. |
| Season | `2025-2026` | The season of events to read, as TheSportsDB names it: 2025-2026 for leagues that span two years, 2026 for others (the seasons stream lists them). |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `leagues` | `id_league` |  | One row per league: ID, name, sport and other names |
| `seasons` | `id_league`, `season` |  | One row per league named in the settings and season |
| `teams` | `id_team` |  | One row per team of the leagues named in the settings: names, stadium, capacity, location, country, year formed and badge |
| `events` | `id_event` |  | One row per event of the season in the settings: teams, scores, round, date and start time, venue, spectators and status |

Every stream is a full refresh, so each sync reads the whole season again and picks up new scores and moved games. TheSportsDB gives times without a time zone; the source keeps them as UTC. How many events and teams a call gives depends on your key.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
