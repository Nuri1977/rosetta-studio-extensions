# Inlet source: Chess.com

Reads public player data from [Chess.com](https://www.chess.com/) into a warehouse for the players you name: their profiles, their current and best ratings for each kind of chess with wins, losses and draws, and their finished games with both players, ratings, results, accuracy and the moves (PGN).

The connector is a config file, [connector.json](connector.json), that the Inlet core's connector engine runs (see [CONNECTORS.md](../core/CONNECTORS.md)), with the few things a config cannot say in [hooks.js](hooks.js). It talks to the API with Node's own `fetch`, so it bundles no client library. It only reads.

> **Tested on sample data only.** The tests run against recorded responses written by hand from Chess.com's API documentation, in the shape it documents. This source has **not been run against a real Chess.com account yet**, and not yet in the desktop app.

## Install

1. Install and switch on **Rosetta Inlet** (`rosetta-studio.inlet`) 0.2.0 or later first.
2. **Settings → Extensions → Install from file**, pick `rosetta-studio.inlet-source-chess-com-<version>.zip` from this repository's `dist/` folder, and switch it on.
3. In the Inlet screen, **New connection → Chess.com**, and fill in the form.

## Signing in

Nothing: the Published-Data API is public and read only, and needs no key. Chess.com asks that calls are made one at a time; the core waits and tries again when it is told to slow down, and sends a user agent that names the source.

**Test source** reads the profile of the first username in the settings, so a misspelt name shows there.

## Settings

| Field | Default | Notes |
|---|---|---|
| Usernames | required | Chess.com usernames separated by commas, such as hikaru or magnuscarlsen. |
| Start date | none | The first month of games to read (games are kept by month). Empty starts on Jan 1 2025. |

## Streams

| Stream | Key | Cursor | Notes |
|---|---|---|---|
| `players` | `player_id` |  | One row per player: ID, name, title, country code, followers, league, status, join and last online times |
| `stats` | `username`, `rules` |  | One row per player and kind of chess (chess_blitz, chess_rapid, ...): last and best rating with dates, wins, losses and draws; other kinds (tactics, puzzle rush) keep their fields in other |
| `game_archives` | `url` |  | One row per player and month that has games, with its address |
| `games` | `uuid` | `end_time` | One row per finished game: time control and class, rules, rated, start and end times, both players with rating and result, accuracy, opening, final position and PGN |

Chess.com keeps games in monthly archives. A sync reads only the months from the saved game's month on, and keeps only games that ended after it. A game between two of the players you name is read twice but kept once by its ID; archive_username says which player's archive it came from. A player added to the settings later starts from the saved game, so run a full refresh after adding one.

## Tests

`node --test tests/*.test.js` in this folder. `tests/recorded.test.js` syncs into DuckDB and needs `INLET_DUCKDB_NODE_API` (see [../core/tests/support/studio.js](../core/tests/support/studio.js)).
